#pragma once

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>
#include <stdlib.h>
#include <time.h>

#define time tel_test_time

typedef int32_t status_t;

typedef struct {
  int charge_percent;
  bool is_charging;
  bool is_plugged;
} BatteryChargeState;

typedef enum {
  APP_MSG_OK = 0,
  APP_MSG_BUSY = 64,
  APP_MSG_NOT_CONNECTED = 8
} AppMessageResult;

typedef struct {
  uint32_t key[32];
  uint32_t value[32];
  uint8_t width[32];
  int count;
} DictionaryIterator;

typedef struct AppTimer AppTimer;
typedef void (*BacklightHandler)(bool on);

#define MESSAGE_KEY_TempRequest 10016
#define MESSAGE_KEY_TelSeq 10046
#define MESSAGE_KEY_TelIndex 10047
#define MESSAGE_KEY_TelCrc 10048
#define MESSAGE_KEY_TelData0 10049

uint16_t time_ms(time_t *tloc, uint16_t *out_ms);
time_t tel_test_time(time_t *tloc);

BatteryChargeState battery_state_service_peek(void);
bool light_is_on(void);
void backlight_service_subscribe(BacklightHandler handler);
void backlight_service_unsubscribe(void);

int persist_read_data(const uint32_t key, void *buffer, const size_t buffer_size);
int persist_write_data(const uint32_t key, const void *data, const size_t size);
status_t persist_delete(const uint32_t key);
bool persist_exists(const uint32_t key);
bool persist_read_bool(const uint32_t key);
int persist_write_bool(const uint32_t key, bool value);

AppMessageResult app_message_outbox_begin(DictionaryIterator **iterator);
uint32_t dict_size(DictionaryIterator *iter);
int dict_write_uint8(DictionaryIterator *iter, const uint32_t key, const uint8_t value);
int dict_write_uint32(DictionaryIterator *iter, const uint32_t key, const uint32_t value);
AppMessageResult app_message_outbox_send(void);
AppTimer *app_timer_register(uint32_t timeout_ms, void (*callback)(void *), void *context);
bool app_timer_cancel(AppTimer *timer);
