#include "mock.h"
#define GFX_NOT_DEFINED -1
struct Arduino_DataBus{}; struct Arduino_ESP32PAR8Q:Arduino_DataBus{template<class...A>Arduino_ESP32PAR8Q(A...){}};
struct Arduino_ESP32SPI:Arduino_DataBus{template<class...A>Arduino_ESP32SPI(A...){}};
struct Arduino_GFX{ int sz=1,col=0,cx=0,cy=0; void setTextSize(int s){sz=s;} void setTextColor(int c){col=c;} void setCursor(int x,int y){cx=x;cy=y;} void print(const String&t){printf("T %d %d %d %d %s\n",cx,cy,sz,col,t.c_str());}
 void fillRect(int x,int y,int w,int h,int c){printf("R %d %d %d %d %d\n",x,y,w,h,c);} void fillScreen(int){} void drawFastHLine(int x,int y,int w,int c){fillRect(x,y,w,1,c);} void drawFastVLine(int x,int y,int h,int c){fillRect(x,y,1,h,c);}
 void fillCircle(int x,int y,int r,int c){printf("C %d %d %d %d\n",x,y,r,c);} void drawCircle(int x,int y,int r,int c){printf("O %d %d %d %d\n",x,y,r,c);} void drawLine(int x,int y,int a,int b,int c){printf("L %d %d %d %d %d\n",x,y,a,b,c);} void drawRect(int x,int y,int w,int h,int c){printf("B %d %d %d %d %d\n",x,y,w,h,c);} void fillTriangle(int a,int b,int c,int d,int e,int f,int col){printf("P %d %d %d %d %d %d %d\n",a,b,c,d,e,f,col);} void flush(){} void begin(){} void displayOff(){} };
struct Arduino_ST7789:Arduino_GFX{template<class...A>Arduino_ST7789(A...){}}; struct Arduino_Canvas:Arduino_GFX{template<class...A>Arduino_Canvas(A...){}};
