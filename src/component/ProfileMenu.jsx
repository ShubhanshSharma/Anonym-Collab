"use client";

import { useEffect, useState } from "react";
import { Avatar, Box, Menu, MenuItem, Typography } from "@mui/material";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function ProfileMenu() {
  const [anchorEl, setAnchorEl] = useState(null);
  const {logout} = useAuth()
  const router = useRouter();

  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const {user} = useAuth();

  useEffect(() => {
    // alert(user);
    console.log(user);
  },[])
  

  const handleLogout = () => {
    // router.push('/sign-in')
    // handleClose();
    // logout();
  }

  return (
    <Box sx={{ display: "flex", alignItems: "center" }}>
      <Avatar
        src={user.avatar} // replace with your image path or user profile pic
        alt="Profile"
        sx={{ cursor: "pointer", width: 40, height: 40 }}
        onMouseEnter={handleOpen} // 👈 open on hover
      />
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        onMouseLeave={handleClose} // 👈 close when mouse leaves
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
        PaperProps={{
          sx: { mt: 1 },
        }}
      >
        <MenuItem onClick={handleClose}>
          <Typography>Profile</Typography>
        </MenuItem>
        <MenuItem onClick={handleClose}>
          <Typography>Settings</Typography>
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <Typography>Logout</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
}
