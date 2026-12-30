// Mines puzzle candidates from simulated games of the four families.
// Usage: mine MODE SIZE START_BOARD SEED SECONDS MAX_DEPTH ATTACKER_SHARE
// Speed only: every printed candidate is proved again by scripts/puzzles/prove.mjs
// with the production engine, so a shortcut here can never reach the game.
#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long u64;
static int n,L,T;
static bool corner_,strong_,shield,fort_,officers,chains,encircle,restrictCorners;
static const int S[6]={0,1,2,2,1,2};
struct Board{unsigned char c[169];};
struct Move{unsigned char k;unsigned char p[7];
 bool operator==(const Move&o)const{return k==o.k&&!memcmp(p,o.p,k);}
 int from()const{return p[0];}int to()const{return p[k-1];}};
static int N[169][4];static vector<int> R[169][4];
static bool isCorner[169],isEdge[169];
static bool thr(int i){return i==T;}
static bool restricted(int i){return i==T||(restrictCorners&&isCorner[i]);}
static bool goal(int i){return corner_?isCorner[i]:isEdge[i];}
static int bord[4][169],bordD[4];
static u64 Z[169][6],Zs;
static mt19937_64 rng;
static double U(){return (rng()>>11)*(1.0/9007199254740992.0);}
static void setup(){
 L=n*n;T=(L-1)/2;int DX[4]={1,-1,0,0},DY[4]={0,0,1,-1};
 for(int i=0;i<L;i++){int x=i%n,y=i/n;isEdge[i]=x==0||y==0||x==n-1||y==n-1;isCorner[i]=(x==0||x==n-1)&&(y==0||y==n-1);
  for(int d=0;d<4;d++){int a=x+DX[d],b=y+DY[d];N[i][d]=a>=0&&b>=0&&a<n&&b<n?b*n+a:-1;R[i][d].clear();while(a>=0&&b>=0&&a<n&&b<n){R[i][d].push_back(b*n+a);a+=DX[d];b+=DY[d];}}}
 for(int i=0;i<n;i++){bord[0][i]=i;bord[1][i]=L-n+i;bord[2][i]=i*n;bord[3][i]=i*n+n-1;}
 bordD[0]=n;bordD[1]=-n;bordD[2]=1;bordD[3]=-1;
 mt19937_64 z(99);for(auto&r:Z)for(auto&v:r)v=z();Zs=z();
}
static u64 hashB(const Board&b){u64 h=0;for(int i=0;i<L;i++)if(b.c[i])h^=Z[i][b.c[i]];return h;}
static int kingOf(const Board&b){for(int i=0;i<L;i++)if(b.c[i]==3)return i;return -1;}
static int dests(const Board&b,int f,int*out){
 int p=b.c[f],m=0;
 for(int d=0;d<4;d++)for(int t:R[f][d]){if(b.c[t])break;if(p==3||!restricted(t))out[m++]=t;}
 if(officers&&p>=3)for(int d=0;d<4;d++){if(R[f][d].size()<2)continue;int o=R[f][d][0],t=R[f][d][1];if(b.c[t]||b.c[o]!=(S[p]==1?2:1))continue;
  if(p==3?!(restricted(f)||restricted(t)):restricted(t))continue;out[m++]=t;}
 return m;
}
static bool canMove(const Board&b,int s){int o[64];for(int i=0;i<L;i++)if(b.c[i]&&S[b.c[i]]==s&&dests(b,i,o))return true;return false;}
static bool encircled(const Board&b){
 static thread_local int q[169];bool seen[169]={0};int m=0;
 for(int i=0;i<L;i++)if(S[b.c[i]]==2){if(isEdge[i])return false;seen[i]=1;q[m++]=i;}
 for(int i=0;i<m;i++)for(int j:N[q[i]])if(j>=0&&!seen[j]&&S[b.c[j]]!=1){if(isEdge[j])return false;seen[j]=1;q[m++]=j;}
 return true;
}
static bool exitFort(const Board&b,int k){
 if(!fort_||k<0||!isEdge[k]||goal(k))return false;int o[64];if(!dests(b,k,o))return false;
 bool in[169]={0},wall[169]={0},st[169];int q[169],m=0,w=0;in[k]=1;q[m++]=k;
 for(int i=0;i<m;i++)for(int j:N[q[i]]){if(j<0||in[j])continue;if(b.c[j]==1)return false;if(b.c[j]==2){wall[j]=1;w++;continue;}in[j]=1;q[m++]=j;}
 if(!w)return false;for(int i=0;i<L;i++)st[i]=b.c[i]==2;
 auto hostile=[&](int j){return j>=0&&!st[j]&&(restricted(j)||!in[j]);};
 auto threat=[&](int i){for(int e=0;e<4;e++){int p=-1;for(int x=0;x<n;x++)if(bord[e][x]==i)p=x;int d=bordD[e];
  if(p<=0||p>=n-1||in[i+d]||st[i+d])continue;for(int j:{p-1,p+1}){if(j<=0||j>=n-1)continue;int a=bord[e][j];if((b.c[a]==2||in[a])&&!in[a+d]&&!st[a+d])return true;}}return false;};
 for(bool ch=true;ch;){ch=false;for(int i=0;i<L;i++)if(st[i]&&((hostile(N[i][0])&&hostile(N[i][1]))||(hostile(N[i][2])&&hostile(N[i][3]))||threat(i))){if(wall[i])return false;st[i]=0;ch=true;}}
 return true;
}
// Returns winner (0 none); ncap is the number of captured pieces.
static int step(const Board&b,int f,int t,Board&c,int&ncap){
 memcpy(c.c,b.c,L);int p=c.c[f],s=S[p];c.c[f]=0;c.c[t]=p;bool cap[169];memset(cap,0,L);
 auto D=[&](int a,int z){return abs(a%n-z%n)+abs(a/n-z/n);};
 if(officers&&p==5&&D(f,t)==2){int mid=(f+t)/2;if(b.c[mid]==1)cap[mid]=1;}
 for(int d=0;d<4;d++){int a=N[t][d];if(a<0||c.c[a]==3||!c.c[a]||S[c.c[a]]!=3-s)continue;int z=N[a][d];if(z>=0&&((c.c[z]&&S[c.c[z]]==s)||(restricted(z)&&!c.c[z])))cap[a]=1;}
 if(shield&&(t%n<2||t%n>n-3||t<2*n||t>=L-2*n))for(int e=0;e<4;e++)for(int i=1;i<n-1;){
  if(S[c.c[bord[e][i]]]!=3-s){i++;continue;}int j=i,d=bordD[e];while(j<n-1&&S[c.c[bord[e][j]]]==3-s)j++;
  int l=bord[e][i-1],r=bord[e][j];auto br=[&](int x){return (c.c[x]&&S[c.c[x]]==s)||(isCorner[x]&&!c.c[x]);};
  if(j-i>=2&&br(l)&&br(r)){bool ok=true,touch=t==l||t==r;for(int x=i;x<j;x++){int y=bord[e][x]+d;if(S[c.c[y]]!=s)ok=false;if(y==t)touch=true;}if(ok&&touch)for(int x=i;x<j;x++)if(c.c[bord[e][x]]!=3)cap[bord[e][x]]=1;}
  i=j;}
 ncap=0;for(int i=0;i<L;i++)if(cap[i]){c.c[i]=0;ncap++;}
 int k=kingOf(c);if(goal(k))return 2;
 if(s==1){
  auto bl=[&](int i){return i>=0&&S[c.c[i]]==1;};auto ho=[&](int i){return i>=0&&(S[c.c[i]]==1||(restricted(i)&&!c.c[i]));};
  int*ns=N[k];bool adj=false,nt=false;int cnt=0;for(int d=0;d<4;d++){if(ns[d]==t)adj=true;if(ns[d]>=0&&thr(ns[d]))nt=true;cnt+=bl(ns[d]);}
  bool caught=false;
  if(adj){
   if(thr(k))caught=cnt==4;
   else if(nt){caught=cnt>=3;for(int d=0;d<4;d++)if(!bl(ns[d])&&!(ns[d]>=0&&thr(ns[d])&&!c.c[ns[d]]))caught=false;}
   else if(strong_){caught=!isEdge[k]&&cnt==4;
    if(officers)for(int d=0;d<4;d+=2){int a=ns[d],z=ns[d+1];if(a!=t&&z!=t)continue;auto com=[&](int x,int y){return x>=0&&y>=0&&c.c[x]==4&&(c.c[y]==4||(isCorner[y]&&!c.c[y]));};if(com(a,z)||com(z,a))caught=true;}}
   else for(int d=0;d<4;d+=2)if((ns[d]==t||ns[d+1]==t)&&ho(ns[d])&&ho(ns[d+1]))caught=true;
  }
  if(caught){ncap++;return 1;}
  if(encircle&&encircled(c))return 1;
 }
 if(exitFort(c,k))return 2;
 return 0;
}
static int cont(const Board&b,int f,int*out){int o[64],m=dests(b,f,o),k=0;for(int i=0;i<m;i++){Board c;int nc;int w=step(b,f,o[i],c,nc);if(nc||(b.c[f]==3&&w==2))out[k++]=o[i];}return k;}
struct Kid{Move m;Board b;int win,cap;};
static void extend(const Kid&k,vector<Kid>&out){
 if(k.win||!k.cap||k.m.k>=7)return;int o[64],m=cont(k.b,k.m.to(),o);
 for(int i=0;i<m;i++){Kid q;q.m=k.m;q.m.p[q.m.k++]=o[i];int nc;q.win=step(k.b,k.m.to(),o[i],q.b,nc);Kid z=q;z.cap=nc;q.cap=k.cap+nc;out.push_back(q);z.m=q.m;extend(z,out);}
}
static long work_,budget_;struct Over{};
static void kids(const Board&b,int s,vector<Kid>&out,bool stale=true){
 out.clear();int o[64];work_+=20;
 for(int i=0;i<L;i++)if(b.c[i]&&S[b.c[i]]==s){int m=dests(b,i,o);for(int j=0;j<m;j++){Kid k;memset(&k.m,0,sizeof k.m);k.m.k=2;k.m.p[0]=i;k.m.p[1]=o[j];k.win=step(b,i,o[j],k.b,k.cap);out.push_back(k);if(chains)extend(k,out);}}
 if(stale)for(auto&k:out)if(!k.win&&!canMove(k.b,3-s))k.win=s;
}
static bool win1(const Board&b,int s){
 if(++work_>budget_)throw Over();
 int k=kingOf(b),o[64];Board c;int nc;
 if(s==2){
  int m=dests(b,k,o);for(int i=0;i<m;i++){if(goal(o[i]))return true;if(fort_&&isEdge[o[i]]&&step(b,k,o[i],c,nc)==2)return true;}
  if(chains||(fort_&&isEdge[k])){vector<Kid> v;if(chains){for(int i=0;i<m;i++){Kid q;memset(&q.m,0,sizeof q.m);q.m.k=2;q.m.p[0]=k;q.m.p[1]=o[i];q.win=step(b,k,o[i],q.b,q.cap);extend(q,v);}}else kids(b,2,v,false);for(auto&q:v)if(q.win==2)return true;}
  return false;
 }
 for(int t:N[k]){if(t<0||b.c[t]||restricted(t))continue;for(int d=0;d<4;d++)for(int f:R[t][d]){if(!b.c[f])continue;if(S[b.c[f]]==1&&step(b,f,t,c,nc)==1)return true;break;}}
 if(chains){// Later hops only follow a capture, so start beside a defender or jump.
  vector<Kid> v;for(int i=0;i<L;i++)if(S[b.c[i]]==1){int m=dests(b,i,o);for(int j=0;j<m;j++){bool near=false;for(int x:N[o[j]])if(x>=0&&S[b.c[x]]==2&&b.c[x]!=3)near=true;if(!near)continue;
   Kid q;memset(&q.m,0,sizeof q.m);q.m.k=2;q.m.p[0]=i;q.m.p[1]=o[j];q.win=step(b,i,o[j],q.b,q.cap);if(q.win==1)return true;if(q.cap)extend(q,v);}}
  for(auto&q:v)if(q.win==1)return true;return false;}
 if(encircle){// Try closing moves only when the white region touches few edge squares.
  static thread_local int q[169];bool seen[169]={0};int m=0,outs=0;for(int i=0;i<L;i++)if(S[b.c[i]]==2){seen[i]=1;q[m++]=i;}
  for(int i=0;i<m;i++){outs+=isEdge[q[i]];if(outs>2)return false;for(int j:N[q[i]])if(j>=0&&!seen[j]&&S[b.c[j]]!=1){seen[j]=1;q[m++]=j;}}
  vector<Kid> v;kids(b,1,v,false);for(auto&x:v)if(x.win==1)return true;
 }
 return false;
}
static unordered_map<u64,bool> tt;static Move killer[12];
static bool winIn(const Board&b,int s,int left);
static bool forced(const Board&b,int s,int left){// opponent (3-s) to move; s has left-1 turns afterwards
 vector<Kid> v;kids(b,3-s,v);if(v.empty())return true;
 for(auto&k:v)if(k.win==3-s)return false;
 for(size_t i=0;i<v.size();i++)if(v[i].m==killer[left]){swap(v[0],v[i]);break;}
 for(auto&k:v)if(k.win!=s&&!winIn(k.b,s,left-1)){killer[left]=k.m;return false;}
 return true;
}
static bool winIn(const Board&b,int s,int left){
 if(left<1)return false;if(win1(b,s))return true;if(left==1)return false;
 u64 h=(hashB(b)^(s==1?Zs:0))*31+left;auto it=tt.find(h);if(it!=tt.end())return it->second;
 vector<Kid> v;kids(b,s,v);bool ok=false;
 for(auto&k:v)if(k.win==s){ok=true;break;}
 if(!ok){
  if(left>2){for(int d=2;d<left&&!ok;d++)ok=winIn(b,s,d);}
  int king=kingOf(b);auto D=[&](int a){return abs(a%n-king%n)+abs(a/n-king/n);};
  if(!ok){stable_sort(v.begin(),v.end(),[&](const Kid&a,const Kid&z){auto sc=[&](const Kid&k){return (s==2?(b.c[k.m.from()]==3?0:5):0)+D(k.m.to())-3*k.cap;};return sc(a)<sc(z);});
   // A move without a threat of its own cannot force a win on the next turn.
   for(auto&k:v)if(!k.win&&(left>2||win1(k.b,s))&&forced(k.b,s,left)){ok=true;break;}}
 }
 if(tt.size()>3000000)tt.clear();tt[h]=ok;return ok;
}
static vector<int> solve(const vector<Kid>&v,int s,int left,int cap){vector<int> r;for(size_t i=0;i<v.size();i++)if(v[i].win==s||(!v[i].win&&left>1&&(left>2||win1(v[i].b,s))&&forced(v[i].b,s,left))){r.push_back(i);if((int)r.size()>=cap)break;}return r;}
struct Info{int near=0,distinct=0,quiet=0,counter=0,king=0,fixed=0,legal=0,threat=0;};
struct Node{vector<Move> m,reply;vector<Node> next;Info f;};
// Few answers per decision. Defenders need one idea: a single move or pieces reaching the
// same square. Attackers usually have several men around, so up to three moves may win.
// The last move may be finished in more ways.
static bool fewAnswers(const vector<Kid>&v,const vector<int>&a,int s,int left){
 if(a.empty()||(int)a.size()>(left==1?8:3))return false;
 if(left>1&&s==2)for(int i:a)if(v[i].m.to()!=v[a[0]].m.to())return false;
 return true;
}
// near: other tempting moves (they threaten to win or capture) which only one to three replies refute.
static bool endless(const Kid&k){int o[64];return chains&&!k.win&&k.cap&&cont(k.b,k.m.to(),o);}
static bool build(const Board&b,int s,int left,Node&node,bool main){
 vector<Kid> v;kids(b,s,v);auto sol=solve(v,s,left,9);if(!fewAnswers(v,sol,s,left))return false;
 // A solution that stops a capture chain half way needs the Finish button: avoid it.
 for(int i:sol)if(endless(v[i]))return false;
 const Kid&k=v[sol[0]];Info&f=node.f;f.legal=v.size();f.quiet=!k.cap;f.king=b.c[k.m.from()]==3;f.counter=win1(b,3-s);f.threat=win1(k.b,s);
 for(int i:sol)node.m.push_back(v[i].m);
 if(left==1)return true;
 if(main)for(auto&x:v){if(x.win||f.near>=8||x.m.to()==k.m.to()&&x.m.from()==k.m.from())continue;if(!win1(x.b,s)&&!x.cap)continue;
  vector<Kid> r;kids(x.b,3-s,r);int stop=0;for(auto&q:r){if(q.win==3-s||(!q.win&&!winIn(q.b,s,left-1)))if(++stop>3)break;}if(stop&&stop<=3)f.near++;}
 for(int i:sol){
  if(v[i].win)return false;
  vector<Kid> r;kids(v[i].b,3-s,r);map<int,int> count;struct C{int i,to,sols;};vector<C> full;
  for(size_t j=0;j<r.size();j++){if(r[j].win||winIn(r[j].b,s,left-2))continue;
   vector<Kid> w;kids(r[j].b,s,w);auto a=solve(w,s,left-1,9);if(a.empty())return false;
   int to=w[a[0]].m.to();count[to]++;if(fewAnswers(w,a,s,left-1))full.push_back({(int)j,to,(int)a.size()});}
  if(full.empty())return false;if(i==sol[0])f.distinct=count.size();
  // Prefer the reply whose answer is least common, then captures and counter-threats.
  double best=-1e9;int pick=0;for(auto&c:full){auto&q=r[c.i];double z=-2.0*count[c.to]/r.size()-.3*c.sols+1.5*(q.cap>0)+2.0*win1(q.b,3-s)+.01*U();if(z>best){best=z;pick=c.i;}}
  node.reply.push_back(r[pick].m);node.next.emplace_back();if(!build(r[pick].b,s,left-1,node.next.back(),main&&i==sol[0]))return false;
 }
 return true;
}
static void printMove(const Move&m){printf("[");for(int i=0;i<m.k;i++)printf(i?",%d":"%d",m.p[i]);printf("]");}
static void printNode(const Node&t){printf("[");for(size_t i=0;i<t.m.size();i++){printf(i?",[":"[");printMove(t.m[i]);if(i<t.reply.size()){printf(",");printMove(t.reply[i]);printf(",");printNode(t.next[i]);}printf("]");}printf("]");}
static set<u64> done;static long gameNo=0;
// Returns the length of the shortest forced win, or 0.
static int analyse(const Board&b,int s,int maxDepth,const char*mode){
 int whites=0,blacks=0;for(int i=0;i<L;i++){if(S[b.c[i]]==2)whites++;if(S[b.c[i]]==1)blacks++;}
 if(whites<3||blacks<n-2)return 0;if(!done.insert(hashB(b)^s).second)return 0;
 tt.clear();work_=0;budget_=1000000000;if(win1(b,s))return 1;int depth=0;
 try{
  for(int d=2;d<=maxDepth&&!depth;d++){budget_=work_+(d==2?100000:d==3?1500000:12000000);
   vector<Kid> v;kids(b,s,v);auto sol=solve(v,s,d,4);if(sol.empty())continue;if(!fewAnswers(v,sol,s,d))return d;depth=d;}
  if(!depth)return 0;
  budget_=work_+20000000;Node root;if(!build(b,s,depth,root,true)||root.f.distinct<2)return depth;
  printf("{\"game\":%ld,\"mode\":\"%s\",\"n\":%d,\"turn\":%d,\"depth\":%d,\"board\":\"",gameNo,mode,n,s,depth);for(int i=0;i<L;i++)printf("%d",b.c[i]);
  printf("\",\"tree\":");printNode(root);printf(",\"f\":[");
  for(const Node*t=&root;;t=&t->next[0]){auto&f=t->f;printf("%s[%d,%d,%d,%d,%d,%d,%d]",t==&root?"":",",f.near,f.distinct,f.quiet,f.counter,f.king,f.threat,f.legal);if(t->next.empty())break;}
  printf("]}\n");fflush(stdout);return depth;
 }catch(Over&){}
 return 0;
}
int main(int c,char**a){
 string mode=a[1];n=atoi(a[2]);string start=a[3];rng.seed(atoll(a[4]));double secs=atof(a[5]);int maxDepth=atoi(a[6]);// a[7]: share of games in which the attackers play the stronger side
 corner_=mode!="tablut";restrictCorners=corner_;strong_=mode=="copenhagen"||mode=="berserk";shield=fort_=mode=="copenhagen";officers=chains=mode=="berserk";encircle=mode!="berserk";
 setup();auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};
 long games=0,won[3]={0,0,0};double think=0;gameNo=rng()%1000000000;
 while(el()<secs){
  Board b;for(int i=0;i<L;i++)b.c[i]=start[i]-'0';int s=1;games++;gameNo++;vector<pair<Board,int>> past;
  int hero=U()<atof(a[7])?1:2;double heat[3]={0,0,0},care[3]={0,0,0};heat[hero]=1.5+U()*2;care[hero]=1;heat[3-hero]=.6+U()*1.6;care[3-hero]=hero==1?.8+U()*.2:.55+U()*.4;
  for(int ply=0;ply<150&&el()<secs;ply++){
   vector<Kid> v;kids(b,s,v);if(v.empty())break;bool over=false;for(auto&k:v)if(k.win==s)over=true;
   if(over){won[s]++;double w0=el();// Walk back through the winner's turns, where the win was being prepared.
    int d=1;for(int i=(int)past.size()-2;i>=6&&el()<secs;i-=2)if(!(d=analyse(past[i].first,past[i].second,min(maxDepth,d+1),mode.c_str())))break;think+=el()-w0;break;}
   past.push_back({b,s});
   budget_=LONG_MAX;int king=kingOf(b);auto D=[&](int x,int y){return abs(x%n-y%n)+abs(x/n-y/n);};
   auto kd=[&](int x){int q=99;for(int i=0;i<L;i++)if(goal(i))q=min(q,D(x,i));return q;};
   double top=-1e9;vector<double> w(v.size());bool careful=U()<care[s];
   for(size_t i=0;i<v.size();i++){auto&k=v[i];double z=2.2*k.cap;int o[64];int k2=kingOf(k.b);
    if(s==1){z+=.35*(D(k.m.from(),king)-D(k.m.to(),king));int m=dests(k.b,k2,o);z-=.12*m;for(int d=0;d<4;d++)if(N[k2][d]>=0&&S[k.b.c[N[k2][d]]]==1)z+=hero==1?1.2:.7;}
    else if(b.c[k.m.from()]==3){z+=(hero==1?-.4:.5)*(kd(king)-kd(k2))+.1*dests(k.b,k2,o);}
    if(win1(k.b,s))z+=1.6;if(careful&&win1(k.b,3-s))z-=40;w[i]=z;top=max(top,z);}
   double sum=0;for(auto&z:w)sum+=z=exp((z-top)*heat[s]);double r=U()*sum;size_t p=0;while(p+1<v.size()&&(r-=w[p])>0)p++;
   Board nb=v[p].b;b=nb;s=3-s;
  }
 }
 fprintf(stderr,"%s%d games %ld won %ld/%ld analysis %.0fs\n",mode.c_str(),n,games,won[1],won[2],think);
}
