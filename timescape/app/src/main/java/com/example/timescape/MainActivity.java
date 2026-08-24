package com.example.timescape;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.view.*;
import android.widget.*;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

public class MainActivity extends Activity {
    private static final int BG=Color.rgb(245,243,237), CARD=Color.WHITE, TEXT=Color.rgb(22,23,25), MUTED=Color.rgb(105,106,108), ACCENT=Color.rgb(130,147,173), WARM=Color.rgb(200,145,125);
    private LinearLayout body, tabs;
    private String mode="いま";
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final Runnable ticker=new Runnable(){ public void run(){ render(); handler.postDelayed(this,1000); }};
    private android.content.SharedPreferences prefs;

    @Override public void onCreate(Bundle b){ super.onCreate(b); prefs=getSharedPreferences("timescape",MODE_PRIVATE); buildShell(); handler.post(ticker); }
    @Override protected void onDestroy(){ handler.removeCallbacks(ticker); super.onDestroy(); }

    private void buildShell(){
        getWindow().setStatusBarColor(BG); getWindow().setNavigationBarColor(BG);
        ScrollView scroll=new ScrollView(this); scroll.setFillViewport(true); scroll.setBackgroundColor(BG);
        LinearLayout root=col(); root.setPadding(dp(16),dp(18),dp(16),dp(32)); scroll.addView(root,new ScrollView.LayoutParams(-1,-2));
        root.addView(text("TIME VISUALIZER",11,MUTED,true));
        TextView title=text("時間は、数字だけじゃない。",30,TEXT,true); title.setPadding(0,dp(4),0,0); root.addView(title);
        TextView sub=text(LocalDate.now().format(DateTimeFormatter.ofPattern("yyyy年M月d日 EEEE",Locale.JAPAN)),13,MUTED,false); sub.setPadding(0,dp(5),0,dp(14)); root.addView(sub);
        HorizontalScrollView hsv=new HorizontalScrollView(this); hsv.setHorizontalScrollBarEnabled(false); tabs=row(); hsv.addView(tabs); root.addView(hsv,new LinearLayout.LayoutParams(-1,-2));
        for(String s:new String[]{"いま","進み具合","過去","残り時間","人生"}) addTab(s);
        body=col(); body.setPadding(0,dp(14),0,0); root.addView(body,new LinearLayout.LayoutParams(-1,-2));
        setContentView(scroll);
    }

    private void addTab(String label){
        Button b=new Button(this); b.setText(label); b.setTextSize(13); b.setAllCaps(false); b.setMinHeight(dp(44)); b.setPadding(dp(16),0,dp(16),0);
        b.setOnClickListener(v->{ mode=label; render(); });
        LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-2,dp(46)); lp.setMargins(0,0,dp(7),0); tabs.addView(b,lp);
    }

    private void render(){ if(body==null)return; body.removeAllViews(); switch(mode){case "いま": nowView();break;case "進み具合": progressView();break;case "過去": pastView();break;case "残り時間": countdownView();break;default: lifeView();} }

    private void nowView(){
        ZonedDateTime n=ZonedDateTime.now(); double p=period("day")[0];
        LinearLayout c=card(); c.addView(label("●  現在時刻"));
        TextView clock=text(String.format(Locale.JAPAN,"%02d:%02d:%02d",n.getHour(),n.getMinute(),n.getSecond()),48,TEXT,true); c.addView(clock);
        c.addView(text(dayPart(n.getHour()),13,MUTED,false)); addBar(c,p); c.addView(text("今日は "+pct(p)+"% 経過しました。",24,TEXT,true)); body.addView(c);
        AnalogClockView av=new AnalogClockView(this); LinearLayout.LayoutParams ap=new LinearLayout.LayoutParams(-1,dp(270)); ap.setMargins(0,dp(12),0,0); body.addView(av,ap);
    }

    private void progressView(){
        addPeriodCard("今日","day"); addPeriodCard("今週","week"); addPeriodCard("今月","month"); addPeriodCard("今年","year");
        double p=period("year")[0]; LinearLayout c=cardWithTop(); c.addView(label("1年を100%として見る")); c.addView(text(LocalDate.now().getYear()+"年は "+pct(p)+"% 経過、残り "+pct(1-p)+"%。",24,TEXT,true)); body.addView(c);
    }

    private void addPeriodCard(String title,String kind){ double[] x=period(kind); LinearLayout c=cardWithTop(); c.addView(label(title)); c.addView(text(pct(x[0])+"%",38,TEXT,true)); addBar(c,x[0]); c.addView(text("経過  "+duration((long)x[1]),15,TEXT,false)); c.addView(text("残り  "+duration((long)x[2]),13,MUTED,false)); body.addView(c); }

    private void pastView(){
        LinearLayout head=card(); head.addView(label("過去と未来")); head.addView(text("時間のどれだけが、すでに過去になったか。",23,TEXT,true)); head.addView(text("バーの左側が過去、右側がこれからです。",13,MUTED,false)); body.addView(head);
        for(String[] x:new String[][]{{"今日","day"},{"今週","week"},{"今月","month"},{"今年","year"}}){ double[] p=period(x[1]); LinearLayout c=cardWithTop(); c.addView(label(x[0])); c.addView(text(pct(p[0])+"% が過去",31,TEXT,true)); addBar(c,p[0]); c.addView(text("過去になった時間  "+duration((long)p[1]),14,TEXT,false)); c.addView(text("残っている時間  "+duration((long)p[2]),13,MUTED,false)); body.addView(c); }
        if(hasBirth()){ double age=exactAge(); double p=Math.min(1,age/90.0); LinearLayout c=cardWithTop(); c.addView(label("人生の過去 — 90年表示")); c.addView(text(pct(p)+"%",40,TEXT,true)); addBar(c,p); c.addView(text(String.format(Locale.JAPAN,"約 %.2f 年が経過",age),16,TEXT,false)); c.addView(text("90年を固定した物差しであり、寿命予測ではありません。",11,MUTED,false)); body.addView(c); }
    }

    private void countdownView(){
        LinearLayout c=card(); c.addView(label("未来までの距離")); long target=prefs.getLong("target",0);
        Button set=new Button(this); set.setAllCaps(false); set.setText(target>0?"日時を変更":"日時をセット"); set.setOnClickListener(v->pickTarget()); c.addView(set,new LinearLayout.LayoutParams(-1,dp(50)));
        if(target<=0)c.addView(text("未来の日時を設定してください。",22,TEXT,true)); else { long d=Math.max(0,target-System.currentTimeMillis()); c.addView(text(d==0?"到達しました":countdown(d),35,TEXT,true)); c.addView(text("予定まで",13,MUTED,false)); Button del=new Button(this); del.setAllCaps(false); del.setText("カウントダウンを消す"); del.setOnClickListener(v->{prefs.edit().remove("target").apply();render();}); c.addView(del); }
        body.addView(c);
    }

    private void pickTarget(){ LocalDateTime base=LocalDateTime.now().plusDays(1).withHour(9).withMinute(0); new DatePickerDialog(this,(d,y,m,day)-> new TimePickerDialog(this,(t,h,min)->{ long ms=LocalDateTime.of(y,m+1,day,h,min).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli(); if(ms>System.currentTimeMillis())prefs.edit().putLong("target",ms).apply(); render();},base.getHour(),base.getMinute(),true).show(),base.getYear(),base.getMonthValue()-1,base.getDayOfMonth()).show(); }

    private void lifeView(){
        LinearLayout c=card(); c.addView(label("人生を90年の点として見る")); Button pick=new Button(this); pick.setAllCaps(false); pick.setText(hasBirth()?"生年月日: "+birth().format(DateTimeFormatter.ofPattern("yyyy/MM/dd")):"生年月日を入力"); pick.setOnClickListener(v->pickBirth()); c.addView(pick,new LinearLayout.LayoutParams(-1,dp(50)));
        if(!hasBirth()) c.addView(text("生年月日を入力してください。",22,TEXT,true)); else { double age=exactAge(); double p=Math.min(1,age/90.0); c.addView(text("90年を基準にすると、約 "+pct(p)+"% の地点。",23,TEXT,true)); c.addView(text("現在 "+(int)age+"歳。1つの点 = 1年。",13,MUTED,false)); addBar(c,p); GridLayout grid=new GridLayout(this); grid.setColumnCount(10); grid.setPadding(0,dp(12),0,0); int a=(int)age; for(int i=0;i<90;i++){ TextView dot=text("●",18,i<a?TEXT:(i==a?WARM:Color.rgb(220,217,210)),false); dot.setGravity(Gravity.CENTER); grid.addView(dot,new GridLayout.LayoutParams()); } c.addView(grid,new LinearLayout.LayoutParams(-1,-2)); }
        body.addView(c);
    }

    private void pickBirth(){ LocalDate b=hasBirth()?birth():LocalDate.now().minusYears(20); DatePickerDialog d=new DatePickerDialog(this,(v,y,m,day)->{ LocalDate x=LocalDate.of(y,m+1,day); prefs.edit().putInt("by",y).putInt("bm",m+1).putInt("bd",day).apply(); render();},b.getYear(),b.getMonthValue()-1,b.getDayOfMonth()); d.getDatePicker().setMaxDate(System.currentTimeMillis()); d.show(); }
    private boolean hasBirth(){return prefs.contains("by");}
    private LocalDate birth(){return LocalDate.of(prefs.getInt("by",2000),prefs.getInt("bm",1),prefs.getInt("bd",1));}
    private double exactAge(){ LocalDate b=birth(), t=LocalDate.now(); int y=t.getYear()-b.getYear(); LocalDate birthday=b.plusYears(y); if(t.isBefore(birthday)){y--; birthday=b.plusYears(y);} LocalDate next=birthday.plusYears(1); double f=(double)java.time.temporal.ChronoUnit.DAYS.between(birthday,t)/Math.max(1,java.time.temporal.ChronoUnit.DAYS.between(birthday,next)); return Math.max(0,y+f); }

    private double[] period(String kind){ ZoneId z=ZoneId.systemDefault(); ZonedDateTime n=ZonedDateTime.now(z), s,e; LocalDate d=n.toLocalDate(); if(kind.equals("day")){s=d.atStartOfDay(z);e=d.plusDays(1).atStartOfDay(z);} else if(kind.equals("week")){LocalDate m=d.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));s=m.atStartOfDay(z);e=m.plusWeeks(1).atStartOfDay(z);} else if(kind.equals("month")){LocalDate f=d.withDayOfMonth(1);s=f.atStartOfDay(z);e=f.plusMonths(1).atStartOfDay(z);} else {LocalDate f=LocalDate.of(d.getYear(),1,1);s=f.atStartOfDay(z);e=f.plusYears(1).atStartOfDay(z);} long a=s.toInstant().toEpochMilli(), b=e.toInstant().toEpochMilli(), now=System.currentTimeMillis(), total=Math.max(1,b-a), elapsed=Math.max(0,Math.min(total,now-a)); return new double[]{(double)elapsed/total,elapsed,total-elapsed}; }

    private void addBar(LinearLayout c,double p){ ProgressBar b=new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal); b.setMax(1000); b.setProgress((int)(Math.max(0,Math.min(1,p))*1000)); b.setProgressTintList(android.content.res.ColorStateList.valueOf(ACCENT)); LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,dp(16)); lp.setMargins(0,dp(12),0,dp(10)); c.addView(b,lp); }
    private LinearLayout card(){ LinearLayout c=col(); c.setPadding(dp(18),dp(18),dp(18),dp(18)); GradientDrawable g=new GradientDrawable(); g.setColor(CARD); g.setCornerRadius(dp(22)); c.setBackground(g); return c; }
    private LinearLayout cardWithTop(){ LinearLayout c=card(); LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2); lp.setMargins(0,dp(12),0,0); c.setLayoutParams(lp); return c; }
    private TextView label(String s){ TextView t=text(s,11,MUTED,false); t.setPadding(0,0,0,dp(8)); return t; }
    private TextView text(String s,int sp,int color,boolean bold){ TextView t=new TextView(this); t.setText(s); t.setTextSize(sp); t.setTextColor(color); t.setLineSpacing(0,1.05f); if(bold)t.setTypeface(Typeface.DEFAULT,Typeface.BOLD); return t; }
    private LinearLayout col(){ LinearLayout l=new LinearLayout(this); l.setOrientation(LinearLayout.VERTICAL); return l; }
    private LinearLayout row(){ LinearLayout l=new LinearLayout(this); l.setOrientation(LinearLayout.HORIZONTAL); return l; }
    private int dp(int v){return (int)(v*getResources().getDisplayMetrics().density+.5f);}
    private String pct(double p){return String.format(Locale.JAPAN,"%.1f",p*100);}
    private String dayPart(int h){return h<6?"深夜":h<12?"午前":h<18?"午後":"夜";}
    private String duration(long ms){long m=ms/60000,d=m/1440,h=m%1440/60,min=m%60; if(d>0)return d+"日 "+h+"時間"; if(h>0)return h+"時間 "+min+"分"; return min+"分";}
    private String countdown(long ms){long s=ms/1000,d=s/86400,h=s%86400/3600,m=s%3600/60,sec=s%60; return d>0?String.format(Locale.JAPAN,"%d日 %02d:%02d:%02d",d,h,m,sec):String.format(Locale.JAPAN,"%02d:%02d:%02d",h,m,sec);}

    private class AnalogClockView extends View {
        Paint p=new Paint(1); public AnalogClockView(Context c){super(c); setBackgroundColor(CARD);} @Override protected void onDraw(Canvas c){super.onDraw(c); float cx=getWidth()/2f,cy=getHeight()/2f,r=Math.min(getWidth(),getHeight())*.38f; p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(dp(2));p.setColor(Color.LTGRAY);c.drawCircle(cx,cy,r,p); ZonedDateTime n=ZonedDateTime.now(); for(int i=0;i<60;i++){double a=Math.toRadians(i*6-90);float in=i%5==0?r*.84f:r*.91f;p.setStrokeWidth(i%5==0?dp(2):dp(1));p.setColor(MUTED);c.drawLine(cx+(float)Math.cos(a)*in,cy+(float)Math.sin(a)*in,cx+(float)Math.cos(a)*r,cy+(float)Math.sin(a)*r,p);} hand(c,cx,cy,r*.5f,(n.getHour()%12+n.getMinute()/60.0)*30,dp(5));hand(c,cx,cy,r*.72f,(n.getMinute()+n.getSecond()/60.0)*6,dp(3));hand(c,cx,cy,r*.82f,n.getSecond()*6,dp(1));p.setStyle(Paint.Style.FILL);p.setColor(TEXT);c.drawCircle(cx,cy,dp(4),p);invalidate();} private void hand(Canvas c,float x,float y,float len,double deg,float w){double a=Math.toRadians(deg-90);p.setStyle(Paint.Style.STROKE);p.setStrokeCap(Paint.Cap.ROUND);p.setStrokeWidth(w);p.setColor(TEXT);c.drawLine(x,y,x+(float)Math.cos(a)*len,y+(float)Math.sin(a)*len,p);}
    }
}
