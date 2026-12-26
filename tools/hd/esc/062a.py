# A320 en final para el perfil de la senda: un fotograma por milla, con la MISMA cámara que 062p (mismo escorzo y tamaño)
CFG.update(fl=1.,sl=1.); s.render.film_transparent=True; WW,HH=520,340; CL=Vector((95,-265,62)); KS=120/325
area((-60,-240,190),(-140,0,60),900000,60,(1,.86,.70)); area((160,-200,20),(-140,0,60),260000,80,(.80,.88,1))
import json; os.makedirs(OUT+'/ils',exist_ok=True); s.render.resolution_x,s.render.resolution_y=WW,HH; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; META=[]
for d in range(1,11):
    x=-30.*d; z=(25-x)*KS; e=park(x,0,-90,z+1.6,2.5); m=Vector((x-1.5,0,z+2.2)); D_=(m-CL).length; camera(tuple(CL),tuple(m),36.*D_/44.); cd.sensor_width=36.; bpy.context.view_layer.update(); META.append([x,round(z,2),round(WW/44.,3),round(D_,2)])
    s.render.filepath=f'{OUT}/ils/a{d:02d}.png'; bpy.ops.render.render(write_still=True); [bpy.data.objects.remove(o,do_unlink=True) for o in list(e.children)+[e]]
print('METAA',META); raise SystemExit
