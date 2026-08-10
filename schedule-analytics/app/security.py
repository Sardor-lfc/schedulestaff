# same idea as TokenFilter.java. node is the only caller, so a shared secret in a
# header is enough. leave the token unset and the check is skipped, which is what
# makes `uvicorn app.main:app` work with no setup.

import hmac

from fastapi import Header, HTTPException

from . import config


async def require_token(x_analytics_token: str = Header(default="")):
    if not config.TOKEN:
        return

    provided = (x_analytics_token or "").strip()
    # not ==, that stops at the first wrong character and the timing leaks the token
    if not hmac.compare_digest(provided, config.TOKEN):
        raise HTTPException(status_code=401, detail="invalid or missing analytics token")
