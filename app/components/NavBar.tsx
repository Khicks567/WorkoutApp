"use client";
import WorkoutandWins from "../../public/WorkoutandWins.png";
import Image from "next/image";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import { MenuItem, Divider, Stack } from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import { Tooltip } from "@mui/material";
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

  const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) =>
    setAnchorElNav(event.currentTarget);

  const handleCloseNavMenu = () => setAnchorElNav(null);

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

  const handleAvatarClick = () => {
    if (user) {
      router.push(`/profile/${user._id}`);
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
              justifyContent: "center",
              textDecoration: "none",
              width: 60,
              height: 60,
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.2)",
            }}
          >
            <Image
              src={WorkoutandWins}
              alt="Workout and Wins Logo"
              width={80}
              height={80}
              style={{ objectFit: "contain", padding: "5px" }}
              priority
            />
          </Box>

          {/* --- MOBILE HAMBURGER MENU --- */}
          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              onClick={handleOpenNavMenu}
              color="inherit"
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorElNav}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              disableScrollLock={true}
              sx={{ display: { xs: "block", md: "none" } }}
            >
              {pages.map((page) => (
                <MenuItem
                  key={page.name}
                  onClick={handleCloseNavMenu}
                  component={Link}
                  href={page.path}
                >
                  <Typography textAlign="center">{page.name}</Typography>
                </MenuItem>
              ))}

              <Divider sx={{ my: 1 }} />

              {user ? (
                <Box>
                  <MenuItem
                    onClick={handleCloseNavMenu}
                    component={Link}
                    href={`/profile/${user._id}`}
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
                  <MenuItem
                    onClick={handleCloseNavMenu}
                    component={Link}
                    href="/login"
                  >
                    <Typography textAlign="center">Login</Typography>
                  </MenuItem>
                  <MenuItem
                    onClick={handleCloseNavMenu}
                    component={Link}
                    href="/siginup"
                  >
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
              alt="Workout and Wins Logo"
              width={140}
              height={40}
              style={{ objectFit: "contain" }}
            />
          </Box>

          {/* ---Desktop NAV LINKS  --- */}
          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" } }}>
            {pages.map((page) => (
              <Button
                key={page.name}
                component={Link}
                href={page.path}
                sx={{ my: 2, color: "white" }}
              >
                {page.name}
              </Button>
            ))}
          </Box>

          {/* --- RIGHT SIDE ACTIONS --- */}
          <Box
            sx={{ flexGrow: 0, display: "flex", alignItems: "center", gap: 1 }}
          >
            {user ? (
              <Stack direction="row" spacing={1} alignItems="center">
                <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1 }}>
                  <Button
                    component={Link}
                    href={`/profile/${user._id}`}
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
                      "&:hover": {
                        borderColor: "white",
                        bgcolor: "rgba(255,255,255,0.1)",
                      },
                    }}
                  >
                    Logout
                  </Button>
                </Box>

                <Tooltip title="View Profile">
                  <IconButton onClick={handleAvatarClick} sx={{ p: 0 }}>
                    <Avatar
                      alt={user.username}
                      src={user.profilePicture || ""}
                      sx={{
                        border: "2px solid white",
                        bgcolor: "#2196f3",
                        width: 40,
                        height: 40,
                      }}
                    >
                      {user.username?.charAt(0).toUpperCase()}
                    </Avatar>
                  </IconButton>
                </Tooltip>
              </Stack>
            ) : (
              <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1 }}>
                <Button component={Link} href="/login" sx={{ color: "white" }}>
                  Login
                </Button>
                <Button
                  component={Link}
                  href="/siginup"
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
