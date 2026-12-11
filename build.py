import glob, json, zipfile

files = glob.glob('img/**/*.png', recursive=True)

with open('data/textures.js', 'w') as f:
    f.write("const textures = ")

with open('data/textures.js', 'a') as f:
    json.dump(files, f, indent=4)
    print("texture cache saved")

files = glob.glob('audio/**/*.mp3', recursive=True)

with open('data/audio.js', 'w') as f:
    f.write("const audio = ")

with open('data/audio.js', 'a') as f:
    json.dump(files, f, indent=4)
    print("audio cache saved")

print("building zip")
with zipfile.ZipFile(".build.zip", "w") as zipf:
    for file in glob.glob('*/*.js', recursive=True):
        print("packing " + file)
        zipf.write(file)
    
    for file in glob.glob('*.js', recursive=True):
        print("packing " + file)
        zipf.write(file)
    
    for file in glob.glob('img/**/*.png', recursive=True):
        print("packing " + file)
        zipf.write(file)
    
    for file in glob.glob('img/**/*.gif', recursive=True):
        print("packing " + file)
        zipf.write(file)
    
    for file in glob.glob('audio/**/*.mp3', recursive=True):
        print("packing " + file)
        zipf.write(file)

    print("packing index.html")
    zipf.write("index.html")

    print("packing style.css")
    zipf.write("style.css")

print("zip zipped")