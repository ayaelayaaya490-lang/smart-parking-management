#include <WiFi.h>
#include <PubSubClient.h>
#include <time.h>

const char* WIFI_SSID = "Redmi Note 14";
const char* WIFI_PASSWORD = "aya125609";

const char* MQTT_SERVER = "10.58.30.99";
const int MQTT_PORT = 1883;

const char* DEVICE_ID = "ESP32_TEST";
const char* SLOT_NUMBER = "P01";

const char* TELEMETRY_TOPIC = "kit-esp32/04/A/telemetry";
const char* STATUS_TOPIC = "kit-esp32/04/A/status";
const char* COMMAND_TOPIC = "kit-esp32/04/A/commands";

const int TRIG_PIN = 26;
const int ECHO_PIN = 27;
const int LED_RED = 13;
const int LED_GREEN = 14;

const float OCCUPIED_DISTANCE = 15.0;

WiFiClient espClient;
PubSubClient mqtt(espClient);

unsigned long lastPublish = 0;
bool manualLedControl = false;

float measureDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000);

  if (duration == 0) return -1;

  return duration * 0.0343 / 2.0;
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  String message = "";

  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }

  Serial.print("MQTT Command received: ");
  Serial.println(message);

  if (message.indexOf("LED_ON") >= 0) {
    manualLedControl = true;
    digitalWrite(LED_GREEN, HIGH);
    Serial.println("GREEN LED ON");
  }
  else if (message.indexOf("LED_OFF") >= 0) {
    manualLedControl = true;
    digitalWrite(LED_GREEN, LOW);
    Serial.println("GREEN LED OFF");
  }
}

void connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWIFI CONNECTED!");
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());

  configTime(0, 0, "pool.ntp.org", "time.google.com");
}

void connectMQTT() {
  while (!mqtt.connected()) {
    Serial.print("Connecting to MQTT...");

    bool connected = mqtt.connect(
      "ESP32_SMART_PARKING_A",
      STATUS_TOPIC,
      1,
      true,
      "{\"deviceId\":\"ESP32_TEST\",\"status\":\"OFFLINE\"}"
    );

    if (connected) {
      Serial.println("MQTT CONNECTED!");

      mqtt.subscribe(COMMAND_TOPIC);

      Serial.println("Subscribed to commands topic");

      String statusPayload =
        "{\"deviceId\":\"ESP32_TEST\",\"status\":\"ONLINE\"}";

      mqtt.publish(STATUS_TOPIC, statusPayload.c_str(), true);
    } else {
      Serial.print("MQTT failed, state: ");
      Serial.println(mqtt.state());
      delay(3000);
    }
  }
}

void setup() {
  Serial.begin(115200);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_RED, OUTPUT);
  pinMode(LED_GREEN, OUTPUT);

  digitalWrite(TRIG_PIN, LOW);
  digitalWrite(LED_RED, LOW);
  digitalWrite(LED_GREEN, LOW);

  connectWiFi();

  mqtt.setServer(MQTT_SERVER, MQTT_PORT);
  mqtt.setCallback(mqttCallback);
  mqtt.setKeepAlive(30);
  mqtt.setBufferSize(512);

  connectMQTT();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWiFi();
  }

  if (!mqtt.connected()) {
    connectMQTT();
  }

  mqtt.loop();

  float distance = measureDistance();

  if (distance < 0) {
    Serial.println("Sensor reading error");
    digitalWrite(LED_RED, LOW);

    if (!manualLedControl) {
      digitalWrite(LED_GREEN, LOW);
    }

    delay(200);
    return;
  }

  bool occupied = distance < OCCUPIED_DISTANCE;

if (manualLedControl) {
  digitalWrite(LED_RED, LOW);
} else {
  digitalWrite(LED_RED, occupied ? HIGH : LOW);
  digitalWrite(LED_GREEN, occupied ? LOW : HIGH);
}

  Serial.print("Distance: ");
  Serial.print(distance);
  Serial.println(" cm");

  if (millis() - lastPublish >= 2000) {
    lastPublish = millis();

    String payload = "{";
    payload += "\"deviceId\":\"ESP32_TEST\",";
    payload += "\"slotNumber\":\"P01\",";
    payload += "\"occupied\":";
    payload += occupied ? "true," : "false,";
    payload += "\"source\":\"real\"";

    time_t now = time(nullptr);

    if (now > 1700000000) {
      payload += ",\"timestamp\":";
      payload += String((unsigned long long)now * 1000ULL);
    }

    payload += "}";

    bool sent = mqtt.publish(TELEMETRY_TOPIC, payload.c_str());

    Serial.println(sent ? "Telemetry sent:" : "Telemetry failed:");
    Serial.println(payload);
  }

  delay(200);
}