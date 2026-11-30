import React, { useEffect, useState } from "react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";
import { Tag } from "../../../Interfaces/TagInterface";
import { useNavigate } from "react-router-dom";
import { useTagGetAPI } from "../../../API/TagAPI/GET.tsx";
import { Box, Chip } from "@mui/material";
import StyleIcon from "@mui/icons-material/Style";
import "../../../css/CarouselTag.css";

export default function CarouselTag() {
  const settings = {
    dots: false,
    infinite: true,
    speed: 4000, // Tăng speed nhẹ để hiệu ứng lướt mượt mà không bị giật
    slidesToShow: 4,
    variableWidth: true,
    slidesToScroll: 1,
    arrows: false, // Tắt mũi tên điều hướng thô để giao diện sạch hơn
    autoplay: true,
    autoplaySpeed: 0, // Cuộn liên tục (marquee effect)
    draggable: true,
    cssEase: "linear",
    pauseOnHover: true, // Cho phép dừng lại khi hover để người dùng dễ click
  };

  const navigate = useNavigate();
  const { getTagList } = useTagGetAPI();
  const [tagList, setTagList] = useState<Tag[]>([]);

  useEffect(() => {
    let isMounted = true;
    const fetchTags = async () => {
      try {
        const response = await getTagList();
        if (isMounted && response && response.length > 0) {
          const uniqueTags: Tag[] = Array.from(
            new Map(response.map((tag: Tag) => [tag._id, tag])).values()
          );
          setTagList(uniqueTags);
        } else if (isMounted) {
          setTagList([]);
        }
      } catch (error) {
        console.error("Error fetching tags:", error);
      }
    };
    fetchTags();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleClickTagToFindArtwork = (id: string, name: string) => {
    navigate(`SearchHome/Tags?TagID=${id}&TagName=${name}`);
  };

  if (tagList.length === 0) return null;

  return (
    <Box className="carousel-tag-wrapper">
      <Slider {...settings}>
        {tagList.map((tag: Tag) => (
          <Box key={tag._id} sx={{ px: 0.8 }}>
            <Chip
              icon={<StyleIcon sx={{ fontSize: "16px !important", color: "#00b4db" }} />}
              label={tag.tagName}
              clickable
              onClick={() => handleClickTagToFindArtwork(tag._id, tag.tagName)}
              className="modern-tag-chip"
            />
          </Box>
        ))}
      </Slider>
    </Box>
  );
}