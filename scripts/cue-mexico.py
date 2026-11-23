from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
folder = root / 'public/episodes/mexico-1848'
voice = json.loads((root / 'public/episodes/poland-1945/episode.json').read_text(encoding='utf8'))['voice']
voice['respell'] = {}
def shot(x, y, span, yaw=0, cut=False):
    return dict(center=[x,y], span=span, pitch=55, yaw=yaw, cut=cut)
def plate(text, sub, hold=2.6):
    return dict(type='callout',text=text,sub=sub,atTime=0,y=1010,size=60,hold=hold)
def place(text,x,y,word,hold=2.5):
    return dict(type='marker',text=text,at=[x,y],atWord=word,hold=hold)
def image(name):
    return dict(type='backdrop',src='episodes/mexico-1848/art/bg-'+name+'.jpg',atTime=0,focus='50% 42%',zoom=[1.02,1.10],dim=.33)
def change(color,word=None):
    cue=dict(type='declare',id='CESSION',color=color,noLabel=True,quiet=True)
    cue.update(dict(atWord=word) if word else dict(atTime=0))
    return cue
def beat(id,say,camera,*actions,date=None):
    if id != 'hook':
        for action in actions:
            action.pop('atTime', None)
    return dict(id=id,say=say,camera=camera,actions=actions,**({'date':date} if date else {}))
west=shot(-114.6,37.2,23,4)
coloma=shot(-117.9,37.3,23,-5,True)
beats=[
beat('hook','California strikes gold.',coloma,image('gold'),change('#2FA36B'),place('Coloma, California',-120.89,38.8,'California',2.4),date='1848-01-24'),
beat('mill','Nine days later, Mexico signs it away. At a sawmill in Coloma, James Marshall spots something shining in the water. He picks it up. Gold.',shot(-119.5,38,19),dict(type='date',date='1848-02-02',atWord='signs'),dict(type='date',date='1848-01-24',atWord='sawmill'),place('Coloma',-120.89,38.80,'Coloma,')),
beat('war','Far to the south, American troops occupy Mexico City. The two countries have been at war since {1846|eighteen forty-six}.',shot(-99.3,20,15,6,True),image('zocalo'),place('Mexico City',-99.13,19.43,'occupy')),
beat('table','Peace negotiators meet outside the capital. They are already working out the terms of a treaty when Marshall makes his discovery in California.',shot(-99.15,19.6,9,-4),image('treaty'),plate('GUADALUPE HIDALGO','Near Mexico City')),
beat('signature','On February second, {1848|eighteen forty-eight}, they sign. Look at the land Mexico agrees to cede to the United States.',west,change('#5B8DEF','sign.'),dict(type='callout',text='MEXICAN CESSION',sub='Land Mexico agrees to cede',atWord='sign.',y=1010,size=62,hold=3),date='1848-02-02'),
beat('area','About {525,000|five hundred twenty-five thousand} square miles. Trace it from the Pacific coast past Los Angeles, across the desert to what is now Utah.',shot(-114.3,36.5,22,-5),plate('525,000 SQ MI','Mexican Cession · approximate'),place('Los Angeles',-118.24,34.05,'Angeles,'),place('Present-day Utah',-111.8,39.3,'Utah.',1.1)),
beat('price','The United States agrees to pay Mexico {$15 million|fifteen million dollars} and take on certain claims its citizens have against Mexico.',west,plate('$15 MILLION','Treaty payment to Mexico')),
beat('baja','Follow the coast south from San Diego. That long peninsula, Baja California? Mexico keeps it.',shot(-115.7,30.5,20,5,True),place('San Diego',-117.16,32.72,'Diego.'),place('Baja California',-114.6,28.4,'Baja')),
beat('home','Now go back to Los Angeles. A family can stay in the same house on the same street and find itself living in a different country.',shot(-117.5,34.8,18,-4,True),image('plaza'),place('Los Angeles',-118.24,34.05,'Angeles.',4)),
beat('loop','And back at the sawmill? Picture the water running through James Marshall’s fingers. Think about which country that river belongs to on the morning when',coloma,image('gold'),change('#2FA36B'),place('Coloma',-120.89,38.80,'river'),date='1848-01-24')]
ep=dict(id='mexico-1848',seriesId='redrawn',series='REDRAWN',episode=10,da=2,title='Gold before the treaty',whisper='California, 1848',data='data/mexico1848.geojson',world=dict(center=[-112,32],thickness=.85),voice=voice,timeline=dict(**{'from':'1846-01-01','to':'1848-12-31','step':1}),counter=False,legend=False,keywords=['gold','Nine','sign.','keeps','house','country'],coverCamera=west,creative=dict(direction='pressure',thesis='Follow one discovery and one signature separated by nine days. Let the border change around a stationary home.',opening='hold',composition='Coloma, the negotiating table, the cession, one home, then Coloma again',rhythm='discovery, ignorance, signature, scale, human consequence, rewind',sound='automatic'),beats=beats)
(folder/'episode.json').write_text(json.dumps(ep,indent=2,ensure_ascii=False)+'\n',encoding='utf8')





