"""
API endpoints for whitelist and blacklist management
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

router = APIRouter()

# In-memory storage for demo (use database in production)
whitelist_store: List[str] = []
blacklist_store: List[str] = []


class ListItem(BaseModel):
    """Model for list item"""
    value: str = Field(..., description="String to add/remove")
    reason: Optional[str] = Field(None, description="Reason for addition")


class ListResponse(BaseModel):
    """Response model for list operations"""
    items: List[str]
    count: int
    last_updated: str


class AddListItemResponse(BaseModel):
    """Response for adding item"""
    success: bool
    message: str
    item: str


@router.get("/whitelist", response_model=ListResponse, summary="Get whitelist")
async def get_whitelist():
    """Get all whitelisted strings"""
    return ListResponse(
        items=whitelist_store,
        count=len(whitelist_store),
        last_updated=datetime.now().isoformat()
    )


@router.post("/whitelist", response_model=AddListItemResponse, summary="Add to whitelist")
async def add_to_whitelist(item: ListItem):
    """Add a string to the whitelist"""
    if item.value in whitelist_store:
        raise HTTPException(status_code=400, detail="Item already in whitelist")
    
    whitelist_store.append(item.value)
    return AddListItemResponse(
        success=True,
        message="Item added to whitelist",
        item=item.value
    )


@router.delete("/whitelist/{item}", summary="Remove from whitelist")
async def remove_from_whitelist(item: str):
    """Remove a string from the whitelist"""
    if item not in whitelist_store:
        raise HTTPException(status_code=404, detail="Item not found in whitelist")
    
    whitelist_store.remove(item)
    return {"success": True, "message": "Item removed from whitelist"}


@router.get("/blacklist", response_model=ListResponse, summary="Get blacklist")
async def get_blacklist():
    """Get all blacklisted strings"""
    return ListResponse(
        items=blacklist_store,
        count=len(blacklist_store),
        last_updated=datetime.now().isoformat()
    )


@router.post("/blacklist", response_model=AddListItemResponse, summary="Add to blacklist")
async def add_to_blacklist(item: ListItem):
    """Add a string to the blacklist"""
    if item.value in blacklist_store:
        raise HTTPException(status_code=400, detail="Item already in blacklist")
    
    blacklist_store.append(item.value)
    return AddListItemResponse(
        success=True,
        message="Item added to blacklist",
        item=item.value
    )


@router.delete("/blacklist/{item}", summary="Remove from blacklist")
async def remove_from_blacklist(item: str):
    """Remove a string from the blacklist"""
    if item not in blacklist_store:
        raise HTTPException(status_code=404, detail="Item not found in blacklist")
    
    blacklist_store.remove(item)
    return {"success": True, "message": "Item removed from blacklist"}

