import csv,json,sys,time
from server import model,THRESHOLD
from sklearn.metrics import accuracy_score,precision_score,recall_score,f1_score,confusion_matrix
rows=list(csv.DictReader(open(sys.argv[1],encoding='utf-8-sig')))
start=time.perf_counter();a=model.encode([r['question1'] for r in rows],normalize_embeddings=True);b=model.encode([r['question2'] for r in rows],normalize_embeddings=True);y=[int(r['is_duplicate']) for r in rows];p=((a*b).sum(axis=1)>=THRESHOLD).astype(int)
metrics=dict(test_pairs=len(y),accuracy=accuracy_score(y,p),precision=precision_score(y,p,zero_division=0),recall=recall_score(y,p,zero_division=0),f1=f1_score(y,p,zero_division=0),confusion_matrix=confusion_matrix(y,p,labels=[0,1]).tolist(),seconds=round(time.perf_counter()-start,2),threshold=THRESHOLD)
open('metrics.json','w').write(json.dumps(metrics,indent=2));print(metrics)
