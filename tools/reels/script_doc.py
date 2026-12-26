"""Build the linked, editable two-chapter performing script. Requires Python 3.10+, python-docx and ffmpeg."""
from pathlib import Path
from io import BytesIO
import json, math, os, subprocess, sys
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

home=Path(__file__).resolve().parents[2]
out=home/'dist'/'剧场制片'
data=json.loads((out/'双章剧本.json').read_text())
doc=Document()
props=doc.core_properties
props.title='命中注定有限公司　晚风镇双章互动剧本'
props.subject='等一下，先别松手　 / 　对面有人吗？'
props.author='命中注定有限公司'
props.comments=''
base=doc.sections[0]
base.page_width,base.page_height= Inches(8.5),Inches(11)
base.left_margin=base.right_margin=Inches(1)
base.top_margin=base.bottom_margin=Inches(.88)
base.header_distance=base.footer_distance=Inches(.49)
base.different_first_page_header_footer=True
W=468
ink='182F3D'
soft='4D646C'
sea='125964'
rust='944C2A'
pale='CCD9D6'
sans='Heiti SC'
song='Songti SC'

def dom(tag,**kw):
    elt=OxmlElement('w:'+tag)
    for k,v in kw.items():elt.set(qn('w:'+k),str(v))
    return elt

def typeface(x,cn,pt,color,bold=False,west='Times New Roman'):
    x.font.name=west
    x.font.size=Pt(pt)
    x.font.color.rgb=RGBColor.from_string(color)
    x.font.bold=bold
    prop=x._element.get_or_add_rPr()
    fonts=prop.rFonts
    for k in ['asciiTheme','hAnsiTheme','eastAsiaTheme','cstheme']:
        if qn('w:'+k) in fonts.attrib: del fonts.attrib[qn('w:'+k)]
    fonts.set(qn('w:eastAsia'),cn)
    prop.append(dom('lang',val='en-US',eastAsia='zh-CN'))

def style(name,cn,size,color,leading,pre=0,post=0,bold=False,west='Times New Roman'):
    styles=doc.styles
    s=styles[name] if name in styles else styles.add_style(name,WD_STYLE_TYPE.PARAGRAPH)
    if name!='Normal':s.base_style=styles['Normal']
    typeface(s,cn,size,color,bold,west)
    f=s.paragraph_format
    f.alignment=WD_ALIGN_PARAGRAPH.LEFT
    f.line_spacing=Pt(leading)
    f.space_after=Pt(post)
    f.space_before=Pt(pre)
    f.keep_together=True
    f.widow_control=True
    p=s._element.get_or_add_pPr()
    for tag in ['autoSpaceDE','autoSpaceDN','snapToGrid']:
        p.append(dom(tag,val='0'))
    return s

style('Normal',song,12,ink,17)
style('TownCover',song,28,ink,40,10,6,True)
style('Heading 1',song,19,ink,29,0,5,True)
style('Heading 2',sans,13,sea,21,10,2,True)
style('Cue',sans,10,soft,15,0,4)
style('Script',song,12,ink,17,0,2)
style('Note',song,11,soft,16,0,2)
style('Select',sans,10,sea,15,3,1)
style('Running',sans,9,soft,13,0,0)
style('Dir',song,11,ink,18,2,3)
style('Kicker',sans,10,rust,16,0,3,True)
style('Logline',song,15,ink,24,6,7)
style('Route',sans,10,soft,15,0,3)
style('Still',song,10,soft,12,6,0)
def para(kind,text=''):
    p=doc.add_paragraph(style=kind)
    if text:p.add_run(text)
    return p

def rule(p,side='bottom',color=pale):
    b=dom('pBdr')
    b.append(dom(side,val='single',sz='5',color=color,space=4))
    p._p.get_or_add_pPr().append(b)

def add(p,text,cn,pt,c,bold=False,west='Times New Roman'):
    r=p.add_run(text)
    typeface(r,cn,pt,c,bold,west)
    return r

marks={}
def mark(p,target):
    n=len(marks)+1
    if target in marks:raise ValueError('重复书签 '+target)
    marks[target]=n
    p._p.append(dom('bookmarkStart',id=n,name='go_'+target))
    p._p.append(dom('bookmarkEnd',id=n))

links=[]
def jump(p,target,label,pt=10):
    links.append(target)
    item=dom('hyperlink',anchor='go_'+target,history='1')
    r=add(p,label,sans,pt,sea,True,'Arial')
    r.font.underline=True
    item.append(r._r)
    p._p.append(item)

def right(p):
    p.paragraph_format.tab_stops.add_tab_stop(Pt(W),WD_TAB_ALIGNMENT.RIGHT)
def pagebreak(p):
    p.paragraph_format.page_break_before=True
def fixed(p):
    p.paragraph_format.keep_with_next=True
def field(p,name):
    r=p.add_run()
    r._r.append(dom('fldChar',fldCharType='begin'))
    txt=dom('instrText')
    txt.text=' '+name+' '
    r._r.append(txt)
    r._r.append(dom('fldChar',fldCharType='separate'))
    r._r.append(dom('t'))
    r._r[-1].text='1'
    r._r.append(dom('fldChar',fldCharType='end'))

p=base.header.paragraphs[0]
p.style='Running'
right(p)
p.add_run('命中注定有限公司　 / 　晚风镇')
p.add_run('\t双章互动剧本')
rule(p)
p=base.footer.paragraphs[0]
p.style='Running'
right(p)
jump(p,'shelf','返回目录',9)
p.add_run('　 / 　')
jump(p,'guide','触发速查',9)
p.add_run('\t')
field(p,'PAGE')
p.add_run('　/　')
field(p,'NUMPAGES')
rule(p,'top')

p=para('Kicker','武汉，二〇〇〇年夏\t晚风镇　 / 　双章互动剧本')
right(p)
rule(p)
mark(p,'shelf')
p=para('TownCover')
add(p,'命中注定有限公司',song,28,ink,True)
para('Logline','“问一下。洗两张，是一人一张吧？”')
image=subprocess.check_output([os.environ.get('FFMPEG','ffmpeg'),'-v','error','-i',str(home/'media/reels/sky.webp'),'-frames:v','1','-c:v','png','-f','image2pipe','pipe:1'])
p=para('Still')
p.paragraph_format.line_spacing=1.0
p.paragraph_format.first_line_indent=Pt(0)
p.alignment=WD_ALIGN_PARAGRAPH.CENTER
pic=p.add_run().add_picture(BytesIO(image),width=Pt(W))
pic._inline.docPr.set('descr','毕业日傍晚，陈屿捧着相机，林夏抱着画本。江面和大桥在身后。')
para('Running','A01　差一点　 / 　七月，下午五点四十，江边台阶。')
p=para('Heading 2')
jump(p,'A01','第一章　等一下，先别松手',13)
para('Script','林夏把两枚硬币留在猫爪底下。明早七点半，她就要走了。她想请你们去问问陈屿，愿不愿意再拍一张。就他们俩。')
p=para('Heading 2')
jump(p,'B01','第二章　对面有人吗？',13)
para('Script','林夏从外地寄来三张描图纸，左边都空着。陈屿坐在面馆，刚说对面没人，又伸手按住老板要收走的那只碗。')
p=para('Select')
for i,(k,t) in enumerate([('F01','白山茶'),('M01','渡口的灯'),('P01','给搭档'),('S01','给自己'),('T01','沿江散步'),('R01','回礼'),('B23','打烊饭'),('guide','触发速查')]):
    if i:p.add_run('　 ')
    jump(p,k,t)
p=para('Running','第一章据《互动剧本与玩法》第四稿，第二章据《对面有人吗》第五稿。原稿页码标在各场右侧。')
p.paragraph_format.space_before=Pt(12)
rule(p,'top')

p=para('Heading 1','从哪儿开始看')
mark(p,'guide')
pagebreak(p)
para('Script','在镇里按 T，重看已经播过的短场。按 B，翻开完整剧本。在「场次与触发」里搜一句话，就能找到这句话的前因后果。翻索引不会改存档。')
para('Heading 2','主游戏自动放映')
for label,desc in [
    ('第一趟委托','油纸伞从江边合影开始，白山茶从花铺的电话开始，渡口从一张改了三遍的纸条开始。最后一件心愿会看之前有没有合印、传递或击掌。'),
    ('交付','油纸伞先看有没有带上合照，再看有没有赶上船。当晚交照片，版本按正面、猫尾、玻璃倒影分开。清晨交照片，只看两个口袋。'),
    ('第七个周六','交过毕业照，再进晚风面馆，才听见老板问「那边有人？」。随后在面馆留一碗面，才接到那通电话。'),
    ('几个月后','接到电话后，再真正送出一封信。回面馆看冬天的约会，进照相馆读两人做的小书。两种后来都可以看。')]:
    p=para('Dir')
    add(p,label+'　',sans,10,rust,True)
    p.add_run(desc)
para('Heading 2','完整剧本里，照片还记得什么')
p=para('Dir')
for target,text,after in [
    ('A06h','递包','时压低一指，才拍得到林夏的手。到'),('A07','暗房','把手印出来，就能看到缝过的肩带。首印裁掉了，才有机会去'),('B04','重印','。连底片上都没有的东西，重印也找不回来。')]:
    jump(p,target,text,11)
    p.add_run(after)
p=para('Dir')
p.add_run('两边都夹好，先洗试样。换画不会寄信。正式装袋以后，下周六只赴一个约。点编号可跳到相应试样。')
for nxt,what in [('B18','一起趁热吃'),('B19','借面馆十秒钟'),('B20','装订一页书')]:
    p=para('Dir')
    jump(p,nxt,what,10)
    for e in data['combinations']:
        if e['next']!=nxt:continue
        p.add_run('　')
        jump(p,e['id'],e['id'])
        p.add_run(' '+e['match'].replace(' × ','和').replace('留一道白边','留白'))
p=para('Heading 2','读法')
para('Note','蓝绿色场号可跳转。每场题下写出入场条件。台词前的琥珀色小字只管紧随其后的句子。信纸、便签和打字机上的字留在画里。')
para('Note','剧场另存进度。空格跳至本场选择，P 暂停，M 静音。红帽按 E，蓝帽按回车，也可点击。合印时红帽用 A、D，蓝帽用左右方向键。夹好两边按 W 试印，或按下方向键留白。')

# Fit complete scenes on a page using fixed leading. A page heading is also
# the visible key to the linked blocks below it. No text is drawn into images.
by_id={r['id']:r for r in data['scenes']}
def units(s,pt=12):
    return sum(pt*(.31 if c in ' .,iltj1' else .58 if c.isascii() else 1) for c in s)
def cost(text,size=12,width=W-9):
    return max(1,math.ceil(units(text,size)/width))

def opt_label(o):
    return (o['seat']+'·' if o['seat'] and not o['label'].startswith(o['seat']) else '')+o['label']+('〔'+o['guard']+'〕' if o['guard'] else '')+' → '
def chunks(r):
    chunk=[]
    total=0
    for o in r['options']:
        w=units(opt_label(o),10)+max(units(o['to'],10)*1.3,25)
        if chunk and total+23+w>W-18:
            yield chunk
            chunk=[]
            total=0
        total+=w+(23 if chunk else 0)
        chunk.append(o)
    if chunk:yield chunk

def cue(r):
    return r['trigger']+(' '+r['arrive'] if r['arrive'] else '')
def height(r):
    n=33+15*cost(cue(r),10)+4
    for ln in r['lines']:
        role=ln['speaker']
        text=ln['text']
        size=12 if role else 11
        w=units(text,size)+(units(role+'　',11) if role else 0)+units(ln['guard']+'　',10) if ln['guard'] else units(text,size)+(units(role+'　',11) if role else 0)
        n+=math.ceil(w/(W-12))*(17 if role else 16)+2
    n+=len(list(chunks(r)))*16+3
    return n
groups=[
    ('A01','第一章　等一下，先别松手','七月，毕业那天'),
    ('F01','白山茶与渡口的灯','沿江的两封委托'),
    ('P01','给搭档','第 0520 号'),
    ('S01','给自己，沿江走走','不用赶船的晚上'),
    ('R01','回礼','下一次开门'),
    ('B01','第二章　对面有人吗？','第七个星期六'),
    ('B08','十张试样，十封回信','只读寄出的那封'),
    ('B18','下周六的约定','早饭、磁带和小书'),
    ('B21','没有事情的电话','九点五十三分'),
    ('B23','打烊后我们坐这儿','晚风面馆'),
]
def divide(aa):
    n=len(aa)
    best=[(0,[])] + [(float('inf'),[]) for _ in aa]
    for j in range(1,n+1):
        h=0
        for i in reversed(range(j)):
            h+=height(aa[i])
            if h>626 and j-i>1:break
            score=best[i][0]+285000+(600-h)**2
            if i and aa[i]['id'].endswith('r') and aa[i-1].get('proof'):score+=9000
            if score<best[j][0]:best[j]=(score,best[i][1]+[aa[i:j]])
    return best[-1][1]
def scene(row):
    p=para('Heading 2')
    mark(p,row['id'])
    fixed(p)
    right(p)
    add(p,row['id']+'　',sans,11,rust,True,'Arial')
    add(p,row['title'],song,14,ink,True)
    add(p,'\t'+row['address']+'　/　卷'+('一' if row['chapter']==1 else '二')+'　'+str(row['page']),sans,9,soft)
    p=para('Cue',cue(row))
    fixed(p)
    for x in row['lines']:
        p=para('Script' if x['speaker'] else 'Note')
        if x['guard']:add(p,'〔'+x['guard']+'〕 ',sans,9.5,rust)
        if x['speaker']:add(p,x['speaker']+'　',sans,10.5,sea if x['type']=='对白' else rust,True)
        p.add_run(x['text'])
    for i,chunk in enumerate(chunks(row)):
        p=para('Select')
        if i:p.paragraph_format.space_before=Pt(0)
        for j,o in enumerate(chunk):
            if j:add(p,'　 / 　',sans,9,soft)
            p.add_run(opt_label(o))
            jump(p,o['to'],'目录' if o['to']=='shelf' else o['to'])

groups_by_id=[list(by_id).index(g[0])for g in groups]+[len(by_id)]
log=[]
for idx,(_,title,context) in enumerate(groups):
    rows=data['scenes'][groups_by_id[idx]:groups_by_id[idx+1]]
    for i,part in enumerate(divide(rows)):
        p=para('Heading 1' if not i else 'Kicker')
        pagebreak(p)
        right(p)
        p.add_run(title)
        add(p,'\t'+('清晨与两则尾声' if part[0]['id']=='A13' else '十点零一分以后' if part[0]['id'] in ('B22','B22b','B26a') else context),sans,10,soft)
        rule(p)
        log.append((len(log)+3,sum(height(s)for s in part),part[0]['id'],part[-1]['id']))
        for item in part:scene(item)
assert not(set(links)-marks.keys())
assert len(marks)==len(data['scenes'])+2
path=out/'晚风镇双章互动剧本.docx'
doc.save(path)
if len(sys.argv)>1:Path(sys.argv[1]).write_text(json.dumps(log,ensure_ascii=False,indent=1))
print(path,len(log)+2,'pages planned',len(links),'jumps')
