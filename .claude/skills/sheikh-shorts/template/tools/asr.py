"""Arabic speech recognition with word times: mlx-whisper on Apple silicon, faster-whisper elsewhere. Same model, same result shape."""
import platform
MAC = platform.system() == 'Darwin' and platform.machine() == 'arm64'; REPO = 'mlx-community/whisper-large-v3-turbo' if MAC else 'deepdml/faster-whisper-large-v3-turbo-ct2'; _m = None
def transcribe(f, prompt=None, words=True):
    global _m
    if MAC:
        import mlx_whisper
        return mlx_whisper.transcribe(f, path_or_hf_repo=REPO, language='ar', word_timestamps=words, initial_prompt=prompt, condition_on_previous_text=False)
    import soundfile; from faster_whisper import WhisperModel
    _m = _m or WhisperModel(REPO, device='cpu', compute_type='int8'); s = list(_m.transcribe(soundfile.read(f, dtype='float32')[0], language='ar', word_timestamps=words, initial_prompt=prompt, condition_on_previous_text=False)[0])
    return {'text': ''.join(x.text for x in s), 'segments': [{'words': [{'word': w.word, 'start': w.start, 'end': w.end, 'probability': w.probability} for w in x.words or []]} for x in s]}
