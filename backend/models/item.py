from pydantic import BaseModel, Field, model_validator
from typing import Literal, Optional
from datetime import date


class ItemCreate(BaseModel):
    item_name: str = Field(..., min_length=2, max_length=100)
    category: str
    type: Literal["lost", "found"]
    location: str
    item_date: date
    description: str = Field(..., min_length=5, max_length=1000)

    private_clue: Optional[str] = None
    image_url: Optional[str] = None

    @model_validator(mode="after")
    def validate_private_clue(self):
        if self.type == "found" and not self.private_clue:
            raise ValueError(
                "Private ownership clue is required for found items"
            )
        return self