# trained models on disk, one file per account.

import os
import re
import threading

import joblib

from .. import config

SAFE_ID = re.compile(r"^[A-Za-z0-9_-]{1,64}$")

_lock = threading.Lock()
_cache = {}


def _path(user_id):
    # the id came off an http request. without this a ../.. writes anywhere.
    if not SAFE_ID.match(user_id or ""):
        raise ValueError("userId is not in a shape we can store")
    return os.path.join(config.MODEL_DIR, f"{user_id}.joblib")


def save(user_id, artifact):
    path = _path(user_id)
    os.makedirs(config.MODEL_DIR, exist_ok=True)

    # write then rename, so a crash mid-save leaves the old model not a broken one
    staging = f"{path}.tmp"
    joblib.dump(artifact, staging)
    os.replace(staging, path)

    with _lock:
        _cache[user_id] = (os.path.getmtime(path), artifact)


def load(user_id):
    path = _path(user_id)
    if not os.path.exists(path):
        return None

    stamp = os.path.getmtime(path)
    with _lock:
        # keyed on mtime, so the 3am retrain is picked up with no restart
        cached = _cache.get(user_id)
        if cached and cached[0] == stamp:
            return cached[1]

    artifact = joblib.load(path)
    with _lock:
        _cache[user_id] = (stamp, artifact)
    return artifact
