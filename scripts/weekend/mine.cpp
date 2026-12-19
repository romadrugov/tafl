#include<bits/stdc++.h>
using namespace std;
const int N=7,L=N*N,T=L/2;
int nb[L][4];bool corner[L],res[L],edge[L];
int b[L],king;vector<int>w,bl;
struct Move {int f,t;};
struct Undo {int c[4],n,k;};
inline int mine(int v){return v==3?2:v;}
template<class F> bool each(int s,F fun){
 for(int pass=0;pass<2;pass++){
 if(pass==0&&s==1)continue;
 for(int f=0;f<L;f++){
 if(pass==0)f=king;
 if((pass==1&&b[f]==s)||pass==0)
 for(int j=0;j<4;j++)for(int t=nb[f][j];t>=0&&!b[t];t=nb[t][j]){
 if(res[t]&&b[f]!=3)continue;if(fun(Move{f,t}))return true;}
 if(!pass)break;
 }}
 return false;
}
int make(Move m,Undo &u){
 u.k=king;u.n=0;int s=mine(b[m.f]);b[m.t]=b[m.f];b[m.f]=0;if(b[m.t]==3)king=m.t;
 if(corner[king])return 2;
 for(int j=0;j<4;j++){int a=nb[m.t][j];if(a<0||b[a]!=3-s)continue;int z=nb[a][j];if(z>=0&&(mine(b[z])==s||(!b[z]&&res[z]))){u.c[u.n++]=a;b[a]=0;}}
 if(s==1){
 bool special=king==T,all=true,near=false,hit=false;
 for(int j=0;j<4;j++){int a=nb[king][j],z=nb[king][j^1];if(a==T)special=true;
 if(a<0||(b[a]!=1&&a!=T))all=false;
 if(a==m.t){near=true;if(z>=0&&(b[z]==1||res[z]))hit=true;}}
 if(special?near&&all:hit)return 1;
 }
 return 0;
}
void undo(Move m,Undo&u){king=u.k;b[m.f]=b[m.t];b[m.t]=0;for(int i=0;i<u.n;i++)b[u.c[i]]=3-mine(b[m.f]);}
int budget;
int escape(){
 if(!edge[king])return 0;int n=0;
 for(int d=0;d<4;d++)for(int j=nb[king][d];j>=0&&!b[j];j=nb[j][d])if(corner[j])n++;
 return n;
}
int S;
int kills(){
 int num=0;
 bool sp=king==T;for(int i:nb[king])if(i==T)sp=true;
 for(int j=0;j<4;j++){
 int x=nb[king][j],opp=nb[king][j^1];if(x<0||res[x]||b[x])continue;
 if(sp){bool good=true;for(int t:nb[king])if(t!=x&&t!=T&&b[t]!=1)good=false;if(!good)continue;}
 else if(opp<0||!(b[opp]==1||res[opp]))continue;
 for(int h=0;h<4;h++)for(int a=nb[x][h];a>=0;a=nb[a][h])if(b[a]){num+=b[a]==1;break;}
 }
 return num;
}
int wins(int s){return s==2?escape():kills();}
bool two(){
 if(wins(S))return true;
 return each(S,[&](Move m){
 if(S==2&&!edge[king]&&(m.f!=king||!edge[m.t]))return false;
 Undo u;make(m,u);
 bool good=wins(S)&&!wins(3-S)&&!each(3-S,[&](Move r){Undo v;int end=make(r,v);bool bad=end||!wins(S);undo(r,v);return bad;});
 undo(m,u);return good;});
}
int solve3(Move &answer){
 if(two())return 0;
 int found=0;
 each(S,[&](Move m){
 Undo u;make(m,u);bool good=!wins(3-S)&&!each(3-S,[&](Move r){
 Undo v;int end=make(r,v);bool bad=end||!two();undo(r,v);return bad;});
 undo(m,u);if(good){answer=m;found++;}return found>1;});
 return found;
}
int main(int argc,char**argv){
 for(int i=0;i<L;i++){int x=i%N,y=i/N;nb[i][0]=x?i-1:-1;nb[i][1]=x<N-1?i+1:-1;nb[i][2]=y?i-N:-1;nb[i][3]=y<N-1?i+N:-1;corner[i]=(!x||x==N-1)&&(!y||y==N-1);edge[i]=!x||!y||x==N-1||y==N-1;res[i]=corner[i]||i==T;}
 mt19937 rng(atoi(argv[1]));
 for(int game=0;game<atoi(argv[2]);game++){
 string ini="0001000000100000020001123211000200000010000001000";
 for(int i=0;i<49;i++)b[i]=ini[i]-48;
 king=T;vector<Move> hist;
 for(int p=0;p<58;p++){
 S=1+p%2;
 if(count(b,b+49,2)<2||count(b,b+49,1)<5||wins(S))break;
 if(p>=6 && (argc>3 ? S==atoi(argv[3]) : (S==2||rng()%3==0))){
 Move ans;if(solve3(ans)==1){
 for(int i:b)cout<<i;cout<<" "<<S<<" "<<ans.f<<" "<<ans.t;for(auto m:hist)cout<<" "<<m.f<<" "<<m.t;cout<<endl;break;}
 }
 vector<Move> ms;each(S,[&](Move m){ms.push_back(m);return false;});
 if(ms.empty())break;
 shuffle(ms.begin(),ms.end(),rng);int best=-999;Move pick=ms.front();
 for(int j=0;j<min((int)ms.size(),8);j++){
 Move m=ms[j];Undo u;make(m,u);int score=(int)(rng()%12)+u.n*5+3*(wins(S)>0)-30*(wins(3-S)>0);
 if(best<score){best=score;pick=m;}undo(m,u);}
 Undo u;if(make(pick,u))break;hist.push_back(pick);
 }
 }
}
