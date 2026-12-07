from pydantic import BaseModel, Field
from typing import Literal


class ClaimCreate(BaseModel):
    item_id: str = Field(..., min_length=1)
    ownership_proof: str = Field(..., min_length=5, max_length=500)
