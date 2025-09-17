// components/MessageOptions.tsx

"use client";

import { useState } from "react";
import { IconButton, Menu, MenuItem } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";

interface MessageOptionsProps {
  onEdit?: () => void;
  onDelete?: () => void;
  onReply?: () => void;
}

export default function MessageOptions({
  onEdit,
  onDelete,
  onReply,
}: MessageOptionsProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div className="flex items-center">
      <IconButton
        size="small"
        onClick={handleClick}
        className="text-gray-500 hover:text-gray-700"
      >
        <MoreVertIcon fontSize="small" />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {onReply && (
          <MenuItem
            onClick={() => {
              onReply();
              handleClose();
            }}
          >
            Reply
          </MenuItem>
        )}
        {onEdit && (
          <MenuItem
            onClick={() => {
              onEdit();
              handleClose();
            }}
          >
            Edit
          </MenuItem>
        )}
        {onDelete && (
          <MenuItem
            onClick={() => {
              onDelete();
              handleClose();
            }}
            className="text-red-500"
          >
            Delete
          </MenuItem>
        )}
      </Menu>
    </div>
  );
}
