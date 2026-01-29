"use client";

import WorkoutandWins from "../../public/WorkoutandWins.png";
import Image from "next/image";
import {
  AppBar,
  Box,
  Toolbar,
  IconButton,
  Typography,
  Menu,
  MenuItem,
  Divider,
  Stack,
  Container,
  Avatar,
  Button,
  Tooltip,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

const pages = [
  { name: "Create Workout", path: "/createWorkouts" },
  { name: "Search Workouts", path: "/displayWorkouts" },
  { name: "Calorie Tracker", path: "/calorie" },
  { name: "Progress Pictures", path: "/progresspictures" },
];

function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [anchorElNav, setAnchorElNav] = useState<null | HTMLElement>(null);
  const [user, setUser] = useState<{
    username: string;
    profilePicture?: string;
    _id: string;
  } | null>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await fetch("/api/profile");
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          localStorage.setItem(
            "user",
            JSON.stringify({
              id: userData._id,
              username: userData.username,
            }),
          );
        } else {
          setUser(null);
          localStorage.removeItem("user");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        setUser(null);
      }
    };

    fetchUserProfile();
  }, [pathname]);

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  // FIX: This handler ensures the menu closes BEFORE navigation
  // to prevent the "frozen" UI issue on mobile.
  const handleNavigate = (path: string) => {
    handleCloseNavMenu();
    router.push(path);
  };

  const handleLogout = async () => {
    handleCloseNavMenu();
    try {
      await fetch("/api/logout", { method: "POST" });
      localStorage.removeItem("user");
      setUser(null);
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/login";
    }
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: "#000068",
        backgroundImage: "none",
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          {/* --- LOGO Desktop --- */}
          <Box
            component={Link}
            href="/"
            sx={{
              display: { xs: "none", md: "flex" },
              mr: 2,
              alignItems: "center",
              textDecoration: "none",
              width: 50,
              height: 50,
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.2)",
            }}
          >
            <Image
              src={WorkoutandWins}
              alt="Logo"
              width={50}
              height={50}
              style={{ objectFit: "contain" }}
              priority
            />
          </Box>

          {/* --- MOBILE HAMBURGER MENU --- */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              onClick={handleOpenNavMenu}
              color="inherit"
              aria-label="menu"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              disableScrollLock={true} // FIX: Prevents body from freezing
              sx={{ display: { xs: "block", md: "none" } }}
              PaperProps={{
                sx: { width: "200px" },
              }}
            >
              {pages.map((page) => (
                <MenuItem
                  key={page.name}
                  onClick={() => handleNavigate(page.path)}
                >
                  <Typography textAlign="center">{page.name}</Typography>
                </MenuItem>
              ))}

              <Divider sx={{ my: 1 }} />

              {user ? (
                <Box>
                  <MenuItem
                    onClick={() => handleNavigate(`/profile/${user._id}`)}
                  >
                    <Typography textAlign="center">Profile</Typography>
                  </MenuItem>
                  <MenuItem onClick={handleLogout}>
                    <Typography textAlign="center" color="error">
                      Logout
                    </Typography>
                  </MenuItem>
                </Box>
              ) : (
                <Box>
                  <MenuItem onClick={() => handleNavigate("/login")}>
                    <Typography textAlign="center">Login</Typography>
                  </MenuItem>
                  <MenuItem onClick={() => handleNavigate("/siginup")}>
                    <Typography textAlign="center">Sign Up</Typography>
                  </MenuItem>
                </Box>
              )}
            </Menu>
          </Box>

          {/* --- LOGO (Mobile) --- */}
          <Box
            component={Link}
            href="/"
            sx={{
              flexGrow: 1,
              display: { xs: "flex", md: "none" },
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Image
              src={WorkoutandWins}
              alt="Logo"
              width={120}
              height={35}
              style={{ objectFit: "contain" }}
            />
          </Box>

          {/* --- Desktop NAV LINKS --- */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {pages.map((page) => (
              <Button
                key={page.name}
                onClick={() => handleNavigate(page.path)}
                sx={{
                  my: 2,
                  color: "white",
                  display: "block",
                  fontWeight: 600,
                }}
              >
                {page.name}
              </Button>
            ))}
          </Box>

          {/* --- RIGHT SIDE ACTIONS (Desktop) --- */}
          <Box
            sx={{ flexGrow: 0, display: "flex", alignItems: "center", gap: 1 }}
          >
            {user ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1 }}>
                  <Button
                    onClick={() => handleNavigate(`/profile/${user._id}`)}
                    sx={{ color: "white", fontWeight: 600 }}
                  >
                    Profile
                  </Button>
                  <Button
                    onClick={handleLogout}
                    variant="outlined"
                    sx={{
                      color: "white",
                      borderColor: "rgba(255,255,255,0.5)",
                      fontWeight: 600,
                      "&:hover": { borderColor: "white" },
                    }}
                  >
                    Logout
                  </Button>
                </Box>

                <Tooltip title="View Profile">
                  <IconButton
                    onClick={() => handleNavigate(`/profile/${user._id}`)}
                    sx={{ p: 0.5 }}
                  >
                    <Avatar
                      alt={user.username}
                      src={user.profilePicture || ""}
                      sx={{
                        border: "2px solid white",
                        bgcolor: "#2196f3",
                        width: 38,
                        height: 38,
                      }}
                    >
                      {user.username?.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1 }}>
                <Button
                  onClick={() => handleNavigate("/login")}
                  sx={{ color: "white" }}
                >
                  Login
                </Button>
                <Button
                  onClick={() => handleNavigate("/siginup")}
                  variant="outlined"
                  sx={{ color: "white", borderColor: "white" }}
                >
                  Sign Up
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default NavBar;
