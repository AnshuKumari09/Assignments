
import re

# Backup check so safety does not depend only on the LLM.
_DISTRESS = re.compile(
    r"\b("
    r"i('m| am) (not (ok|okay)|panicking|overwhelmed|scared|crying|"
    r"anxious|upset|uncomfortable|distressed)|"
    r"i (can'?t|cannot) (do this|cope)( any ?more)?|"
    r"i need (a break|help)|"
    r"i want to stop|"
    r"i want to end (this|the) role.?play|"
    r"please stop (the )?(role.?play|simulation)|"
    r"i feel unsafe|"
    r"this is too much for me"
    r")\b",
    re.I
)


def sounds_distressed(text: str) -> bool:
    normalized = text.replace("’", "'")
    return bool(_DISTRESS.search(normalized))
