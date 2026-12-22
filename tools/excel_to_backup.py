import sys
import openpyxl, json, datetime, sys
wv=openpyxl.load_workbook(sys.argv[2] if len(sys.argv)>2 else 'Finanz-Cockpit.xlsx',data_only=True)
def dk(d): return d.year*10000+d.month*100+d.day
nid=[1]
def nxt():
    nid[0]+=1; return nid[0]
PK={'Alltag/Spass':'Alltag'}
e=wv['Einstellungen']
st={'income':e['B3'].value,'shares':{},'extra':{},'bookings':[],'incomes':[],'abos':[],'balance':None,'noSpend':{},
    'chips':['Lebensmittel','Tanken','Restaurant','Drogerie','Lieferdienst','Kino'],'customCats':[],'cleared':1,
    'tour':{'seen':1,'plan':1,'abos':1,'tips':{}}}
for r in range(15,21):
    n=PK.get(e.cell(r,1).value,e.cell(r,1).value)
    st['shares'][n]=round(e.cell(r,2).value*100,4); st['extra'][n]=round((e.cell(r,4).value or 0)*100,4)
cats={e.cell(r,1).value:e.cell(r,2).value for r in range(37,81) if e.cell(r,1).value}
b=wv['Buchungen']; unknown=set()
for r in b.iter_rows(min_row=4,max_row=503,values_only=True):
    if r[0] and r[1] and r[2] is not None:
        c=str(r[1]).rstrip()
        if c not in cats: unknown.add(c)
        st['bookings'].append({'id':nxt(),'d':dk(r[0]),'cat':c,'amt':round(float(r[2]),2),'note':str(r[5] or '').strip()})
inc=wv['Einnahmen']
for r in inc.iter_rows(min_row=4,max_row=303,values_only=True):
    if r[0] and r[1] and r[2] is not None:
        st['incomes'].append({'id':nxt(),'d':dk(r[0]),'art':str(r[1]).rstrip(),'amt':float(r[2]),'note':str(r[4] or '')})
a=wv['Abos']; iv={'m':1,'v':3,'q':3,'h':6,'j':12}
for r in a.iter_rows(min_row=4,max_row=43,values_only=True):
    if r[0] and r[1] and r[4]:
        st['abos'].append({'id':nxt(),'name':str(r[0]).strip(),'amt':float(r[1]),'every':iv.get(str(r[2])[:1].lower(),1),'first':dk(r[4]),'cancel':dk(r[6]) if r[6] else 0})
s=wv['Sonntag']; st['weeks']={}
for r in s.iter_rows(min_row=19,max_row=78,values_only=True):
    if isinstance(r[0],datetime.datetime):
        if r[1] not in (None,''): st['balance']={'d':dk(r[0]),'amt':float(r[1])}
        if str(r[2] or '').strip().lower()=='x':
            mon=r[0]-datetime.timedelta(days=6); st['weeks'][str(dk(mon))]={'done':1,'at':dk(r[0]),'vorsatz':''}
w=wv['Wohlstand']; st['deposits']=[]
for r in w.iter_rows(min_row=53,max_row=352,values_only=True):
    if r[0] and r[1] and r[2] is not None:
        st['deposits'].append({'id':nxt(),'d':dk(r[0]),'asset':str(r[1]).rstrip(),'amt':float(r[2]),'note':str(r[4] or '')})
st['assets']=[{'name':w.cell(r,1).value,'type':w.cell(r,7).value,'stand':w.cell(r,3).value} for r in range(40,48)]
Z=wv['Ziele']
st['debts']=[{'id':nxt(),'name':str(Z.cell(r,1).value).strip(),'rest':float(Z.cell(r,2).value or 0),'zins':round((Z.cell(r,3).value or 0)*100,4),'rate':float(Z.cell(r,4).value or 0)} for r in range(21,35) if Z.cell(r,1).value]
st['trips']=[{'id':nxt(),'name':Z.cell(r,1).value,'cost':float(Z.cell(r,2).value or 0),'saved':float(Z.cell(r,3).value or 0),'until':dk(Z.cell(r,4).value) if isinstance(Z.cell(r,4).value,datetime.datetime) else 0} for r in range(12,17) if Z.cell(r,1).value]
W=wv['Warteliste']; st['wishes']=[]
stmap={'kaufen':'kaufen','gekauft':'gekauft','gestrichen':'gestrichen'}
for r in W.iter_rows(min_row=4,max_row=203,values_only=True):
    if r[0] and r[1]:
        st['wishes'].append({'id':nxt(),'d':dk(r[0]),'name':str(r[1]).strip(),'price':float(r[2] or 0),'status':stmap.get(str(r[4] or '').strip().lower(),'wartet')})
st['cfg']={'waitDays':e['B6'].value,'waitLimit':e['B7'].value,'ngMonths':e['B8'].value,'rendite':round(e['B9'].value*100,4),'entnahme':round(e['B10'].value*100,4),'jahresManual':e['B11'].value or 0}
st['months']={}; st['nextId']=nid[0]+1
json.dump(st,open(sys.argv[1],'w'),ensure_ascii=False)
print('unknown cats',unknown)
print('bookings',len(st['bookings']),min(x['d'] for x in st['bookings']),max(x['d'] for x in st['bookings']),'sum',round(sum(x['amt'] for x in st['bookings']),2))
for k in ['incomes','abos','deposits','debts','trips','wishes']: print(k,len(st[k]))
print('balance',st['balance'],'weeks',st['weeks'],'cfg',st['cfg'],'shares',st['shares'],st['extra'])
