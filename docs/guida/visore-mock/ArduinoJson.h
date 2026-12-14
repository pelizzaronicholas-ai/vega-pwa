#include "mock.h"
struct JsonVariant; struct JsonArray{ JsonVariant*begin()const; JsonVariant*end()const; JsonVariant operator[](int)const; };
struct JsonVariant{ JsonVariant operator[](const char*)const{return {};} JsonVariant operator[](int)const{return {};} template<class T>T as()const{return T();}
 template<class T>T operator|(T d)const{return d;} const char*operator|(const char*d)const{return d;} bool isNull()const{return 0;} template<class T>JsonVariant&operator=(const T&){return *this;} operator JsonArray()const{return {};} };
struct JsonObject{ JsonObject(){} JsonObject(const JsonVariant&){} JsonVariant operator[](const char*)const{return {};} };
inline JsonVariant*JsonArray::begin()const{return 0;} inline JsonVariant*JsonArray::end()const{return 0;} inline JsonVariant JsonArray::operator[](int)const{return {};}
struct JsonDocument{ JsonVariant v; JsonVariant operator[](const char*){return {};} };
template<class A,class B>int deserializeJson(A&,const B&){return 0;} template<class A>void serializeJson(A&,String&){}
