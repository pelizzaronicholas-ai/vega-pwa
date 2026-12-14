#include "mock.h"
struct NimBLEConnInfo{}; struct NimBLEServer; struct NimBLEServerCallbacks{virtual void onConnect(NimBLEServer*,NimBLEConnInfo&){} virtual void onDisconnect(NimBLEServer*,NimBLEConnInfo&,int){}};
struct NimBLECharacteristic; struct NimBLECharacteristicCallbacks{virtual void onWrite(NimBLECharacteristic*,NimBLEConnInfo&){}};
struct NimBLECharacteristic{std::string getValue(){return "";} void setValue(const uint8_t*,size_t){} void notify(){} void setCallbacks(void*){}};
struct NimBLEService{NimBLECharacteristic*createCharacteristic(const char*,int){return 0;} void start(){}};
struct NimBLEServer{void setCallbacks(void*){} NimBLEService*createService(const char*){return 0;}};
struct NimBLEAdvertising{void addServiceUUID(const char*){} void setName(const char*){} void enableScanResponse(bool){} void start(){}};
struct NimBLEDevice{static void init(const char*){} static NimBLEServer*createServer(){return 0;} static NimBLEAdvertising*getAdvertising(){return 0;} static void startAdvertising(){}};
namespace NIMBLE_PROPERTY{enum{NOTIFY=1,WRITE=2,WRITE_NR=4};}
