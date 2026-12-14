#pragma once
#include <string>
#include <cstdint>
#include <cstring>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <algorithm>
using std::min; using std::max;
struct String { std::string s; String(){} String(const char*c):s(c?c:""){} String(int v):s(std::to_string(v)){} String(unsigned v):s(std::to_string(v)){} String(unsigned long v):s(std::to_string(v)){}
 String(float v,unsigned d){char b[24];std::snprintf(b,24,"%.*f",(int)d,v);s=b;} String(float v,int d):String(v,(unsigned)d){} unsigned length()const{return s.size();} const char*c_str()const{return s.c_str();} float toFloat()const{return atof(s.c_str());}
 String substring(int a,int b=1000)const{return String(a<(int)s.size()?s.substr(a,b-a).c_str():"");} String&operator+=(const String&o){s+=o.s;return *this;} String&operator+=(char c){s+=c;return *this;} };
inline String operator+(const String&a,const String&b){String r=a;r+=b;return r;}
typedef const char __f;
uint32_t millis(); uint32_t micros(); void delay(int); void pinMode(int,int); void digitalWrite(int,int); int digitalRead(int); int analogReadMilliVolts(int);
#define HIGH 1
#define LOW 0
#define OUTPUT 1
#define INPUT_PULLUP 2
#define constrain(x,a,b) ((x)<(a)?(a):((x)>(b)?(b):(x)))
size_t strlcpy(char*,const char*,size_t);
typedef void* QueueHandle_t; QueueHandle_t xQueueCreate(int,int); int xQueueSend(QueueHandle_t,const void*,int); int xQueueReceive(QueueHandle_t,void*,int);
#define pdTRUE 1
using std::isnan;
