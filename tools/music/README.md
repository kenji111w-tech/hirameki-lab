# 曲の 作り方（ひらめきラボ「ひらめきの 小部屋」 D・92 BPM・62.6 秒）
元の 場所：/home/claude/ui-refresh/audio-src/（ここは 写し。サンプル素材なし・numpy で 合成）
    python3 polish4_tracks.py lab        # out/lab.wav
    ffmpeg -i out/lab.wav -ac 1 -c:a aac -b:a 56k -movflags +faststart ../../audio/lab.m4a
