import React, { useContext, useEffect, useState } from 'react';
import { ThemeContext } from '../Themes/ThemeProvider.tsx';
import Box from '@mui/material/Box';
import { Typography } from '@mui/material';
import '../../css/SeeMoreUser.css';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Avatar from '@mui/material/Avatar';
import { CardActionArea } from '@mui/material';
import Pagination from '@mui/material/Pagination';
import { UserGetAPI } from '../../API/UserAPI/GET.tsx';
import { Creator } from '../../Interfaces/UserInterface.ts';
import { PlaceHoldersImageCard } from './PlaceHolders.jsx';
import { useNavigate } from "react-router-dom";

export default function SeeMoreUser() {
  const { theme } = useContext(ThemeContext);
  const { getAllUsers } = UserGetAPI();

  const [creatorList, setCreatorList] = useState<Creator[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 15;
  const navigate = useNavigate();

  const savedAuth = sessionStorage.getItem('auth');
  const savedUser: Creator | null = savedAuth ? JSON.parse(savedAuth) : null;
  const currentUserId = savedUser?.userId;

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await getAllUsers();
        const userArray = Array.isArray(res) ? res : res?.data || [];
        setCreatorList(userArray);
      } catch (err) {
        console.error("Error fetching users:", err);
        setCreatorList([]);
      }
    };

    fetchUsers();
  }, []);

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = creatorList.slice(indexOfFirstUser, indexOfLastUser);
  const pageCount = Math.ceil(creatorList.length / usersPerPage);

  const handleUserClick = (targetId: any) => {
    navigate(`/characters/profile/${targetId}`);
  };

  const handleChangePage = (event: any, value: number) => {
    setCurrentPage(value);
  };

  function UserList() {
    return (
      <>
        {currentUsers.map((user: any) => {
          const userId = user._id || user.user_id || user.userId || user.id;
          const fullName =
            `${user.firstName || user.first_name || ""} ${user.lastName || user.last_name || ""}`.trim() ||
            user.userName ||
            "Nghệ sĩ";
          const avatar =
            user.profilePicture || user.profile_picture || "/images/ava.jpg";
          const bg =
            user.backgroundPicture || user.background_picture || "/images/defaultbgr.jpg";
          const followers = user.followerCount ?? user.follower_count ?? 0;

          return (
            <Card key={userId} sx={{ width: '30%', marginBottom: '20px', borderRadius: '18px', overflow: 'hidden' }}>
              <CardActionArea onClick={() => handleUserClick(userId)}>
                <CardMedia
                  component="img"
                  height="140"
                  image={bg}
                  alt="Background Image"
                />
                <CardContent>
                  <div className="infouser">
                    <Typography gutterBottom variant="h5" component="div" style={{ marginBottom: '0' }}>
                      <div className="avartar">
                        <Avatar
                          alt={fullName}
                          src={avatar}
                          sx={{ width: 100, height: 100 }}
                          style={{ border: '3px solid white' }}
                        />
                      </div>
                      {user.userName || fullName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>{fullName}</strong>
                      <br /> Followers: {followers}
                    </Typography>
                  </div>
                </CardContent>
              </CardActionArea>
            </Card>
          );
        })}
      </>
    );
  }

  return (
    <div className="Box-content">
      <Box
        className="box"
        sx={{
          color: theme.color,
          backgroundColor: `rgba(${theme.rgbBackgroundColor},0.97)`,
          transition: theme.transition,
          width: '95%',
          margin: 'auto',
          borderRadius: '5px',
          marginBottom: '15px',
          paddingTop: '30px',
        }}
      >
        <Typography variant="h5" style={{ marginLeft: '100px' }}>
          Recommended User:
        </Typography>
        <div className="grid-container">
          {currentUsers.length !== 0 ? <UserList /> : <PlaceHoldersImageCard />}
        </div>
        {pageCount > 1 && (
          <div className="pagination">
            <Pagination count={pageCount} page={currentPage} onChange={handleChangePage} />
          </div>
        )}
      </Box>
    </div>
  );
}
