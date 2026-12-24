
import uuid
from dataclasses import dataclass, field
from fastapi import HTTPException
from app.core.prompts import GREETING

ACTIVITIES = (
    "shower",
    "warm_towel",
    "washing_hands",
    "washing_face"
)

CONSENT_STATES = (
    "considering",
    "agreed",
    "declined",
    "withdrawn"
)


@dataclass
class Session:
    history: list = field(
        default_factory=lambda: [("Margaret", GREETING)]
    )

    offers: list = field(default_factory=list)

    consent: dict = field(
        default_factory=lambda: dict.fromkeys(
            ACTIVITIES, "not_discussed"
        )
    )

    behaviour: str = "neutral"
    distressed: bool = False

    # Tracks repeated forceful or dismissive behaviour
    forceful_count: int = 0

    def script(self):
        return "\n".join(
            f"{who}: {line}" for who, line in self.history
        )

    def memory(self):
        return (
            f"Student offers: {self.offers}\n"
            f"Consent history: {self.consent}\n"
            f"Last student behaviour: {self.behaviour}\n"
            f"Forceful behaviour count: {self.forceful_count}"
        )

    def update(self, out: dict):
        self.behaviour = str(
            out.get("tone") or "neutral"
        )

        # Update repeated forceful behaviour counter
        if self.behaviour in ("forceful", "dismissive"):
            self.forceful_count += 1

        elif self.behaviour == "patient":
            self.forceful_count = max(
                0, self.forceful_count - 1
            )

        offer = out.get("offer")
        if offer:
            self.offers.append(str(offer))

        changes = out.get("consent", {})

        if isinstance(changes, dict):
            for item, state in changes.items():

                if item not in ACTIVITIES:
                    continue

                if state not in CONSENT_STATES:
                    continue

                previous = self.consent[item]

                if previous == "agreed" and state == "declined":
                    self.consent[item] = "withdrawn"

                elif previous == "declined" and state in (
                    "considering",
                    "agreed"
                ):
                    self.consent[item] = state

                elif previous == "withdrawn" and state == "declined":
                    self.consent[item] = "withdrawn"

                else:
                    self.consent[item] = state


sessions: dict[str, Session] = {}


def create() -> str:
    sid = uuid.uuid4().hex
    sessions[sid] = Session()
    return sid


def get(sid: str) -> Session:
    if sid not in sessions:
        raise HTTPException(
            404, "Session not found. Start again."
        )

    return sessions[sid]
