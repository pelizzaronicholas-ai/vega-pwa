#include "v0.cpp"
uint32_t millis(){return 5000;} size_t strlcpy(char*d,const char*s,size_t n){snprintf(d,n,"%s",s);return 0;}
int main(int c,char**v){ batPct=87; linked=true; std::string what=c>1?v[1]:"main";
 sol.valid=true; sol.dist=100; sol.elev=2.27f; sol.wind=-0.35f; sol.ws=2.0f; sol.wd=270; sol.tof=352; sol.vel=270; sol.en=95; sol.sup=false; timerSec=90;
 if(what=="main"){screen=PG_MAIN; drawMain();}
 if(what=="card"){ cardN=9; for(int i=0;i<9;i++){card[i].d=25*(i+2); card[i].e=(card[i].d-50)*0.0455f; card[i].w=-card[i].d*0.0035f;} screen=PG_CARD; drawCard();}
 if(what=="stage"){ scN=2; strcpy(sc[0].name,"Stage 2"); sc[0].n=4; const int d[4]={75,100,125,150}; const float e[4]={0.98f,2.27f,3.73f,5.33f};
   for(int i=0;i<4;i++){ScRow&q=sc[0].r[i]; snprintf(q.id,4,"%d",i+1); q.d=d[i]; q.e=e[i]; q.w=-d[i]*0.0035f; q.ok=true;} screen=PG_STAGE; drawStageCard();}
 if(what=="hold"){ holdN=4; const int d[4]={50,75,100,150}; const float e[4]={0,0.98f,2.27f,5.33f}; const char*id[4]={"A","B","C","D"};
   for(int i=0;i<4;i++){strcpy(holds[i].id,id[i]); holds[i].d=d[i]; holds[i].e=e[i]; holds[i].w=-0.02f;} screen=PG_HOLD; drawHold();}
 drawFrame(); }
