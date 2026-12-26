// Nubes volumétricas (densidad fractal + marcha de luz con dispersión múltiple aproximada). Salida RGBA de 8 bits.
// nube modo W H d0 d1 y0 y1 F h per semilla  sx sy sz  sol(rgb) amb(rgb) alto  ganancia salida
// modo s: mar de nubes, una capa de distancia [d0,d1] (x lineal y enlazable: periodo per metros en W px; y0..y1 = filas css bajo el horizonte)
// modo c: cumulonimbo en perspectiva (F en px, h=altura del ojo m)
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
static inline unsigned h3(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static inline float r01(unsigned h){return (h&0xffffff)/16777216.f;}
static int SEED; 
static inline float sm(float t){return t*t*t*(t*(t*6-15)+10);}
static inline int wr(int a,int p){a%=p;return a<0?a+p:a;}
static float vn(float x,float y,float z,int px){int xi=floorf(x),yi=floorf(y),zi=floorf(z);float fx=sm(x-xi),fy=sm(y-yi),fz=sm(z-zi);float c[2];
 int a0=px?wr(xi,px):xi,a1=px?wr(xi+1,px):xi+1;for(int k=0;k<2;k++){float q=r01(h3(a0,yi,zi+k+SEED)),w=r01(h3(a1,yi,zi+k+SEED)),e=r01(h3(a0,yi+1,zi+k+SEED)),r=r01(h3(a1,yi+1,zi+k+SEED));float m=q+(w-q)*fx,n=e+(r-e)*fx;c[k]=m+(n-m)*fy;}return c[0]+(c[1]-c[0])*fz;}
static float wo(float x,float y,float z,int px){int xi=floorf(x),yi=floorf(y),zi=floorf(z);float m=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int xa=px?wr(xi+a,px):xi+a;unsigned h=h3(xa,yi+b,zi+c+SEED*7);float dx=xi+a+r01(h)-x,dy=yi+b+r01(h*2654435761u+11)-y,dz=zi+c+r01(h*3266489917u+77)-z;float d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}return 1-sqrtf(m);}
static inline float ss(float a,float b,float x){float t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);}
static float per; static char M; static float TOP=0,BOT=-900,SC;
// mar: penachos de tamaño L (m) con cimas redondeadas
static float den(float x,float y,float z,int lod){
 if(M=='s'){ if(z>TOP+420||z<BOT)return 0;float L=SC;int p=(int)(per/L+.5f);float u=x/L,v=y/L,w=z/L;
  float b=vn(u*.25f,v*.25f,3.1f,p/4),c=.62f*wo(u,v,w*.8f,p)+.38f*vn(u*.5f,v*.5f,w*.5f+9,p/2);float hh=(b-.55f)*900+ (c-.42f)*620; float g=(hh-z)/260.f; if(g<-.8f)return 0; if(g>2.2f)return 1;
  if(lod<2){g-=.62f*(1-wo(u*3,v*3,w*3,p*3))-.20f; g-=.34f*(1-wo(u*7,v*7,w*7,p*7))-.14f; if(lod<1)g-=.20f*(vn(u*19,v*19,w*19,p*19)-.4f);} return ss(0,.42f,g);}
 // cumulonimbo: torre + yunque
 float X=x,Y=y;float r=sqrtf(X*X+Y*Y*1.2f);if(z<0||z>12400||r>17000)return 0;float a=0;
 float ta=ss(8600,11200,z);float R=4300+900*sinf(z*.0011f)+1500*(1-ss(0,3500,z));float q=1-r/R;q*=1;float an=1-sqrtf((X-3200)*(X-3200)/(1.9f*1.9f)+Y*Y)/7600.f;float an2=an>0?an:0;float dz=z>10700?(z-10700)/1500.f:(10700-z)/(1500.f+4200.f*an2*an2);float ay=an*1.3f-dz*dz*.8f;
 float sd=0;static const float T[7][4]={{-4200,-1500,4600,2500},{-2600,-2600,6900,2300},{3600,-1900,5200,2400},{5600,-900,3000,2100},{-6000,-600,2600,2000},{800,-2900,8000,2400},{2100,-3000,3600,2200}};
 for(int i=0;i<7;i++){float ddx=X-T[i][0],ddy=Y-T[i][1],ddz=z>T[i][2]?z-T[i][2]:(T[i][2]-z)*.22f;float k=1-sqrtf(ddx*ddx+ddy*ddy+ddz*ddz)/T[i][3];if(k>sd)sd=k;}
 a=q*(1-ta*.6f);if(z>10200)a-=(z-10200)/1500.f;if(sd>a)a=sd;int ice=0;if(ay>a){a=ay;ice=1;} if(a<-.10f)return 0;
 float u=x/1900,v=y/1900,w=z/1900;float e=.55f*(1-wo(u,v,w,0))+.27f*(1-wo(u*2.3f,v*2.3f,w*2.3f,0));if(lod<2)e+=.16f*(1-wo(u*5.3f,v*5.3f,w*5.3f,0))+.09f*(1-wo(u*11,v*11,w*11,0));if(lod<1)e+=.06f*vn(u*27,v*27,w*27,0);
 if(ice){float f=vn(x/5200,y/900,z/500,0)*.6f+vn(x/1500,y/420,z/260,0)*.4f;return ss(0,.5f,a*1.1f-(f-.25f)*.8f-e*.12f)*.55f;} return ss(0,.20f,a*1.15f-(e-.22f)*.95f);}
int main(int n,char**v){int A=1;M=v[A++][0];int W=atoi(v[A++]),H=atoi(v[A++]);
#define F_() atof(v[A++])
 float d0=F_(),d1=F_(),y0=F_(),y1=F_(),F=F_(),h=F_();per=F_();SEED=atoi(v[A++]);float sx=F_(),sy=F_(),sz=F_(),sr=F_(),sg=F_(),sb=F_(),ar=F_(),ag=F_(),ab=F_(),br=F_(),gain=F_();const char*of=v[A++];SC=M=='s'?F_():0;
 {float l=sqrtf(sx*sx+sy*sy+sz*sz);sx/=l;sy/=l;sz/=l;}
 float SIG=M=='s'?.0105f:.0042f;unsigned char*O=malloc((size_t)W*H*4);int N=M=='s'?110:190;
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float R=0,G=0,B=0,Al=0;const int SS=2;for(int s=0;s<SS;s++){float jx=r01(h3(i,j,s+5)),jy=(s+.5f)/SS;float ox,oy=0,oz=h,dx,dy=1,dz;float yy=y0+(y1-y0)*(j+jy)/H;
   if(M=='s'){ox=per*(i+jx)/W;dx=0;dz=-yy/F;}else{ox=0;dx=(i+jx-W*.5f)*((y1-y0)/H)/F;dz=-yy/F;}
   float a=d0,b=d1;if(M=='s'){float ztop=TOP+420;if(oz+dz*a>ztop){if(dz>=0)continue;float t=(ztop-oz)/dz;if(t>a)a=t;}if(a>=b)continue;if(dz<0){float t=(BOT-oz)/dz;if(t<b)b=t;}}
   float len=sqrtf(1+dx*dx+dz*dz),st=(b-a)/N,T=1,r=0,g=0,bb=0;float t=a+st*r01(h3(i,j,s+91));int emp=0;
   for(;t<b;){float x=ox+dx*t,y=t,z=oz+dz*t;float Y=M=='c'?y-(d0+d1)*.5f:y;float X=M=='c'?x-br*0:x;float d=den(X,Y,z,2);float q=st;if(M=='c')q=st*.5f;if(d<=0){t+=q*1.6f;emp++;continue;}d=den(X,Y,z,0);if(d<=.002f){t+=q*.6f;continue;}float fs=q*.32f;float od=d*SIG*fs*len,al=1-expf(-od);
     float ls=M=='s'?38:130,l=ls*.5f,tau=0;for(int k=0;k<7;k++){tau+=den(X+sx*l,Y+sy*l,z+sz*l,k<3?1:2)*SIG*ls;l+=ls;ls*=1.45f;}
     float cs=(dx*sx+dy*sy+dz*sz)/len;float ph=.55f+1.5f*powf(cs>0?cs:0,8);float pw=1-expf(-d*2.6f-tau*1.2f);float L=(ph*expf(-tau)+.42f*expf(-tau*.27f)+.20f*expf(-tau*.075f))*(.45f+.55f*pw);
     float hh=M=='s'?ss(BOT*.55f,320,z):ss(-500,10500,z);float am=(.30f+.70f*hh)*(.62f+.38f*expf(-tau*.10f));
     r+=T*al*(L*sr+am*ar);g+=T*al*(L*sg+am*ag);bb+=T*al*(L*sb+am*ab);T*=1-al;if(T<.012f){T=0;break;}t+=fs;}
   R+=r;G+=g;B+=bb;Al+=1-T;}
  Al/=SS;R/=SS;G/=SS;B/=SS;if(Al>1e-4f){R/=Al;G/=Al;B/=Al;}float C[3]={R*gain,G*gain,B*gain};unsigned char*o=O+((size_t)j*W+i)*4;for(int k=0;k<3;k++){float q=C[k];q=q*(1+q*.18f)/(1+q*.62f);q=powf(q<0?0:q>1?1:q,1/2.2f);o[k]=q*255+.5f;}o[3]=Al*255+.5f;}
 FILE*f=fopen(of,"wb");fwrite(O,1,(size_t)W*H*4,f);fclose(f);return 0;}
