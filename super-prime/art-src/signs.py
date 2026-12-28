from PIL import Image,ImageDraw,ImageFont
T='/root/tools/node_modules/@expo-google-fonts/'
B=T+'black-han-sans/400Regular/BlackHanSans_400Regular.ttf';P=T+'ibm-plex-sans-kr/700Bold/IBMPlexSansKR_700Bold.ttf'
def mk(name,w,h,items):
    im=Image.new('L',(w,h),0);d=ImageDraw.Draw(im)
    for t,f,s,x,y,a in items: d.text((x,y),t,font=ImageFont.truetype(f,s),fill=255,anchor=a)
    open(name,'wb').write(im.tobytes())
mk('s_station.raw',800,200,[('폐역',B,130,400,92,'mm'),('이 역은 운행을 멈췄습니다',P,34,400,172,'mm')])
mk('s_hang.raw',800,200,[('1구역',B,120,60,100,'lm'),('출입 금지',B,92,740,100,'rm')])
mk('s_poster.raw',200,300,[('실종',B,84,100,50,'mm'),('10년 전',P,30,100,210,'mm'),('그날 밤',P,30,100,250,'mm')])

mk('s_mall.raw',800,200,[('지하 상가',B,120,400,84,'mm'),('물이 차오르면 위로 올라가세요',P,34,400,168,'mm')])
mk('s_mall2.raw',800,200,[('2구역',B,120,60,100,'lm'),('침수',B,104,740,100,'rm')])
mk('s_ward.raw',800,200,[('제3병동',B,122,400,84,'mm'),('면회는 끝났습니다',P,36,400,168,'mm')])
mk('s_ward2.raw',800,200,[('3구역',B,120,60,100,'lm'),('비상구',B,104,740,100,'rm')])
im=Image.new('L',(400,720),0);d=ImageDraw.Draw(im)
for i,t in enumerate(['분식','옷수선','약국','사진관','오락실','꽃집']): d.text((200,60+120*i),t,font=ImageFont.truetype(B,96),fill=255,anchor='mm')
open('s_neon.raw','wb').write(im.tobytes())
im=Image.new('L',(400,480),0);d=ImageDraw.Draw(im)
for i,t in enumerate(['301호','302호','303호','수술실']): d.text((200,60+120*i),t,font=ImageFont.truetype(B,90),fill=255,anchor='mm')
open('s_room.raw','wb').write(im.tobytes())
mk('s_town.raw',800,200,[('물탑촌',B,170,400,100,'mm')])

