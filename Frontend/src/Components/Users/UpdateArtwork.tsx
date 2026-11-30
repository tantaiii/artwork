import React, {
  useState,
  useContext,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  Box,
  Container,
  Grid,
  Typography,
  Stack,
  Card,
  CardMedia,
  Button,
  Chip,
  Autocomplete,
  TextField,
  FormControlLabel,
  Snackbar,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  Radio,
  RadioGroup,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import PublicIcon from "@mui/icons-material/Public";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import * as Yup from "yup";
import { useFormik, FieldArray, FormikProvider } from "formik";
import { useNavigate, useParams, Link } from "react-router-dom";

import { ThemeContext } from "../Themes/ThemeProvider.tsx";
import CustomizedTextField from "../StyledMUI/CustomizedTextField.tsx";
import CustomizedSwitch from "../StyledMUI/CustomizedSwitch.jsx";
import { Artwork } from "../../Interfaces/ArtworkInterfaces.ts";
import { Tag } from "../../Interfaces/TagInterface.ts";
import { useUpdateArtwork } from "../../API/ArtworkAPI/PUT.tsx";
import { useAuth } from "../../secure/AuthContext.tsx";
import { useTagGetAPI } from "../../API/TagAPI/GET.tsx";
import { useArtworkGetAPI } from "../../API/ArtworkAPI/GET.tsx";
import { ApiResponse } from "../../service/api.tsx";

function UpdateArtwork() {
  const { id } = useParams();
  const { theme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const { user } = useAuth();

  const { postArtwork } = useUpdateArtwork();
  const { getTagList } = useTagGetAPI();
  const { getArtworkById } = useArtworkGetAPI();

  const [priceSwitch, setPriceSwitch] = useState(false);
  const [listOfTags, setListOfTags] = useState<Tag[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetched, setFetched] = useState(false);

  const validationSchema = Yup.object({
    artworkName: Yup.string().required("Please enter a name for your artwork."),
    description: Yup.string().required("Please provide a description of your artwork."),
    price: Yup.number()
      .min(0, "Price must be positive")
      .nullable()
      .transform((value) => (isNaN(value) ? null : value))
      .when("purchasable", {
        is: true,
        then: (schema) =>
          schema.required("Price is required when purchasable").min(0.01, "Price must be greater than 0"),
        otherwise: (schema) => schema.notRequired(),
      }),
  });

  const formik = useFormik<Partial<Artwork>>({
    enableReinitialize: true,
    validateOnChange: true,
    initialValues: {
      _id: "",
      artworkName: "",
      description: "",
      purchasable: false,
      price: 0,
      privacy: "public",
      tagID: [],
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      const formattedTagIds = (values.tagID || [])
        .map((tag: any) => (typeof tag === "object" ? tag?._id || tag?.tagID : tag))
        .filter(Boolean);

      const payload = {
        ...values,
        purchasable: priceSwitch,
        price: priceSwitch ? Number(values.price) : 0,
        privacy: values.privacy || "public",
        tagID: formattedTagIds,
      };

      try {
        const response = (await postArtwork(payload)) as ApiResponse<any>;

        if (
          response?.status === true ||
          response?.status === 200 ||
          response?.data?.status === "success"
        ) {
          setShowSuccess(true);
          setTimeout(() => {
            setShowSuccess(false);
            navigate(`/characters/artwork/${values._id || id}`);
          }, 1500);
        } else {
          setErrorMessage(response?.error?.message || response?.data?.message || "Update failed");
          setShowError(true);
        }
      } catch (error: any) {
        setErrorMessage(error?.message || "Update failed");
        setShowError(true);
      } finally {
        setSubmitting(false);
      }
    },
  });

  const fetchData = useCallback(async () => {
    if (!id || fetched) return;

    setLoading(true);
    try {
      const tags: Tag[] | undefined = await getTagList();
      setListOfTags(tags || []);

      const artworkData = (await getArtworkById(id)) as ApiResponse<any>;
      const rawArt = artworkData?.data;

      if (!rawArt) {
        setErrorMessage("Artwork not found");
        setShowError(true);
        return;
      }

      const rawTagList = rawArt.tagID || [];
      const artworkTags: Tag[] = rawTagList
        .map((rawTag: any) => {
          if (typeof rawTag === "string") {
            const foundTag = (tags || []).find((t: Tag) => t._id === rawTag);
            return foundTag ? { _id: foundTag._id, tagName: foundTag.tagName } : null;
          } else if (typeof rawTag === "object" && (rawTag._id || rawTag.id)) {
            return {
              _id: rawTag._id || rawTag.id,
              tagName: rawTag.tagName,
            };
          }
          return null;
        })
        .filter(Boolean) as Tag[];

      const isPurchasable = Boolean(rawArt.purchasable);
      setPriceSwitch(isPurchasable);

      formik.setValues({
        _id: rawArt._id || id,
        artworkName: rawArt.artworkName || "",
        description: rawArt.description || "",
        purchasable: isPurchasable,
        privacy: rawArt.privacy || "public",
        imageFile: rawArt.imageFile || {
          image: rawArt.image_url || rawArt.image || "",
          preview: rawArt.preview_url || rawArt.preview || "",
        },
        price: Number(rawArt.price) || 0,
        tagID: artworkTags,
      });

      setFetched(true);
    } catch {
      setErrorMessage("Failed to load artwork data");
      setShowError(true);
    } finally {
      setLoading(false);
    }
  }, [id, fetched, getTagList, getArtworkById]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const availableTags = useMemo(() => {
    if (!listOfTags.length || !formik.values.tagID) return listOfTags;
    const selectedIds = formik.values.tagID
      .map((tag: any) => (typeof tag === "object" ? tag?._id || tag?.tagID : tag))
      .filter(Boolean);
    return listOfTags.filter((option: Tag) => !selectedIds.includes(option._id));
  }, [listOfTags, formik.values.tagID]);

  const handleSwitchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setPriceSwitch(checked);
    formik.setFieldValue("purchasable", checked);
  };

  const previewImage =
    formik.values.imageFile?.image ||
    formik.values.imageFile?.preview ||
    (formik.values as any)?.image_url ||
    (formik.values as any)?.preview_url ||
    "/placeholder.jpg";

  if (loading) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        minHeight="80vh"
      >
        <CircularProgress size={50} sx={{ color: "#00b4db", mb: 2 }} />
        <Typography variant="body1" sx={{ color: theme.color, fontWeight: 600 }}>
          Loading artwork details...
        </Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        backgroundImage: "url('/images/desk.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        minHeight: "100vh",
        py: { xs: 4, md: 6 },
        px: 2,
        display: "flex",
        alignItems: "center",
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={0}
          sx={{
            backgroundColor: `rgba(${theme?.rgbBackgroundColor || "255, 255, 255"}, 0.90)`,
            backdropFilter: "blur(20px)",
            borderRadius: "24px",
            p: { xs: 3, md: 5 },
            boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
            border: "1px solid rgba(255, 255, 255, 0.4)",
          }}
        >
          {/* Back button & Header */}
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 4 }}>
            <Button
              component={Link}
              to={`/characters/artwork/${id}`}
              startIcon={<ArrowBackIcon />}
              sx={{
                borderRadius: "12px",
                textTransform: "none",
                fontWeight: 600,
                color: theme.color,
                backgroundColor: "rgba(0, 0, 0, 0.04)",
                "&:hover": { backgroundColor: "rgba(0, 180, 219, 0.1)", color: "#00b4db" },
              }}
            >
              Back to Artwork
            </Button>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                letterSpacing: "-0.5px",
                background: "linear-gradient(135deg, #00b4db, #0083b0)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Update Artwork
            </Typography>
          </Stack>

          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={4}>
              {/* CỘT TRÁI: FORM ĐIỀU CHỈNH THÔNG TIN */}
              <Grid item xs={12} md={7}>
                <Stack spacing={3}>
                  <CustomizedTextField
                    name="artworkName"
                    label="Artwork Title"
                    value={formik.values.artworkName}
                    onChange={formik.handleChange}
                    error={formik.touched.artworkName && Boolean(formik.errors.artworkName)}
                    helperText={formik.touched.artworkName && formik.errors.artworkName}
                    fullWidth
                  />

                  <CustomizedTextField
                    name="description"
                    label="Description"
                    value={formik.values.description}
                    onChange={formik.handleChange}
                    multiline
                    rows={4}
                    error={formik.touched.description && Boolean(formik.errors.description)}
                    helperText={formik.touched.description && formik.errors.description}
                    fullWidth
                  />

                  {/* Quản lý Tags */}
                  {listOfTags.length > 0 && (
                    <FormikProvider value={formik}>
                      <Box
                        sx={{
                          p: 2.5,
                          borderRadius: "16px",
                          backgroundColor: "rgba(0, 0, 0, 0.02)",
                          border: `1px solid rgba(0, 0, 0, 0.08)`,
                        }}
                      >
                        <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 700, color: theme?.color }}>
                          Artwork Tags
                        </Typography>

                        <FieldArray
                          name="tagID"
                          render={(arrayHelpers) => (
                            <>
                              <Autocomplete
                                options={availableTags}
                                getOptionLabel={(option: Partial<Tag>) => option.tagName || ""}
                                isOptionEqualToValue={(option: Partial<Tag>, value: any) =>
                                  (option._id || (option as any).tagID) === (value._id || value.tagID)
                                }
                                onChange={(_, value: Partial<Tag> | null) => {
                                  if (value) {
                                    arrayHelpers.push({
                                      _id: value._id,
                                      tagID: value._id,
                                      tagName: value.tagName,
                                    });
                                  }
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Add tags to help people discover your art..."
                                    size="small"
                                    sx={{
                                      "& .MuiOutlinedInput-root": {
                                        borderRadius: "12px",
                                        backgroundColor: theme?.backgroundColor || "#fff",
                                      },
                                    }}
                                  />
                                )}
                              />

                              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 2 }}>
                                {formik.values.tagID?.map((tag: any, index: number) => (
                                  <Chip
                                    key={tag._id || tag.tagID || index}
                                    label={`#${tag.tagName || "Tag"}`}
                                    onDelete={() => arrayHelpers.remove(index)}
                                    sx={{
                                      borderRadius: "10px",
                                      fontWeight: 600,
                                      backgroundColor: "rgba(0, 180, 219, 0.12)",
                                      color: "#0083b0",
                                      border: "1px solid rgba(0, 180, 219, 0.25)",
                                      "& .MuiChip-deleteIcon": {
                                        color: "#0083b0",
                                        "&:hover": { color: "#d32f2f" },
                                      },
                                    }}
                                  />
                                ))}
                              </Stack>
                            </>
                          )}
                        />
                      </Box>
                    </FormikProvider>
                  )}

                  {/* Tùy chọn Bán Artwork */}
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: "16px",
                      backgroundColor: "rgba(0, 0, 0, 0.02)",
                      border: "1px solid rgba(0, 0, 0, 0.08)",
                    }}
                  >
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <SellOutlinedIcon sx={{ color: "#00b4db" }} />
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                            Monetize this Artwork
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Allow buyers to purchase full unwatermarked resolution
                          </Typography>
                        </Box>
                      </Stack>
                      <CustomizedSwitch
                        checked={priceSwitch}
                        onChange={handleSwitchChange}
                      />
                    </Stack>

                    {priceSwitch && (
                      <Box sx={{ mt: 2.5 }}>
                        <CustomizedTextField
                          name="price"
                          label="Price in Coins"
                          type="number"
                          value={formik.values.price}
                          onChange={formik.handleChange}
                          error={formik.touched.price && Boolean(formik.errors.price)}
                          helperText={formik.touched.price && formik.errors.price}
                          fullWidth
                        />
                      </Box>
                    )}
                  </Box>

                  {/* Quyền riêng tư bài viết (Privacy Setting) */}
                  <Box
                    sx={{
                      p: 2.5,
                      borderRadius: "16px",
                      backgroundColor: "rgba(0, 0, 0, 0.02)",
                      border: "1px solid rgba(0, 0, 0, 0.08)",
                    }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                      <LockOutlinedIcon sx={{ color: "#00b4db" }} />
                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                          Quyền riêng tư bài viết (Privacy)
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Kiểm soát ai có thể tìm thấy và xem tác phẩm này
                        </Typography>
                      </Box>
                    </Stack>

                    <RadioGroup
                      name="privacy"
                      value={formik.values.privacy || "public"}
                      onChange={(e) => formik.setFieldValue("privacy", e.target.value)}
                    >
                      <Stack spacing={1.2}>
                        <Box
                          onClick={() => formik.setFieldValue("privacy", "public")}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            p: 1.5,
                            borderRadius: "12px",
                            cursor: "pointer",
                            border: `1.5px solid ${
                              (formik.values.privacy || "public") === "public"
                                ? "#00b4db"
                                : "rgba(0,0,0,0.08)"
                            }`,
                            backgroundColor:
                              (formik.values.privacy || "public") === "public"
                                ? "rgba(0, 180, 219, 0.08)"
                                : "transparent",
                            transition: "all 0.2s ease",
                          }}
                        >
                          <Radio
                            size="small"
                            checked={(formik.values.privacy || "public") === "public"}
                            value="public"
                          />
                          <PublicIcon sx={{ fontSize: 20, mx: 1, color: "#00b4db" }} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              Công khai (Public)
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Mọi người đều có thể tìm kiếm và xem bài viết này
                            </Typography>
                          </Box>
                        </Box>

                        <Box
                          onClick={() => formik.setFieldValue("privacy", "followers")}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            p: 1.5,
                            borderRadius: "12px",
                            cursor: "pointer",
                            border: `1.5px solid ${
                              formik.values.privacy === "followers"
                                ? "#ff9800"
                                : "rgba(0,0,0,0.08)"
                            }`,
                            backgroundColor:
                              formik.values.privacy === "followers"
                                ? "rgba(255, 152, 0, 0.08)"
                                : "transparent",
                            transition: "all 0.2s ease",
                          }}
                        >
                          <Radio
                            size="small"
                            checked={formik.values.privacy === "followers"}
                            value="followers"
                          />
                          <PeopleAltOutlinedIcon sx={{ fontSize: 20, mx: 1, color: "#ff9800" }} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              Chỉ người theo dõi (Followers Only)
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Chỉ những người theo dõi bạn mới có thể xem bài viết này
                            </Typography>
                          </Box>
                        </Box>

                        <Box
                          onClick={() => formik.setFieldValue("privacy", "private")}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            p: 1.5,
                            borderRadius: "12px",
                            cursor: "pointer",
                            border: `1.5px solid ${
                              formik.values.privacy === "private"
                                ? "#f44336"
                                : "rgba(0,0,0,0.08)"
                            }`,
                            backgroundColor:
                              formik.values.privacy === "private"
                                ? "rgba(244, 67, 54, 0.08)"
                                : "transparent",
                            transition: "all 0.2s ease",
                          }}
                        >
                          <Radio
                            size="small"
                            checked={formik.values.privacy === "private"}
                            value="private"
                          />
                          <LockOutlinedIcon sx={{ fontSize: 20, mx: 1, color: "#f44336" }} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>
                              Chỉ mình tôi (Private)
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Chỉ bạn mới có thể xem được bài viết này
                            </Typography>
                          </Box>
                        </Box>
                      </Stack>
                    </RadioGroup>
                  </Box>
                </Stack>
              </Grid>

              {/* CỘT PHẢI: XEM TRƯỚC ẢNH */}
              <Grid item xs={12} md={5}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    borderRadius: "18px",
                    backgroundColor: "rgba(0, 0, 0, 0.03)",
                    border: "1px solid rgba(0, 0, 0, 0.08)",
                    textAlign: "center",
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5, color: "text.secondary" }}>
                    Current Artwork Image
                  </Typography>

                  <Box
                    sx={{
                      width: "100%",
                      borderRadius: "14px",
                      overflow: "hidden",
                      backgroundColor: "#fff",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                      mb: 2,
                    }}
                  >
                    <CardMedia
                      component="img"
                      image={previewImage}
                      alt="Artwork Preview"
                      sx={{
                        width: "100%",
                        maxHeight: "380px",
                        objectFit: "contain",
                      }}
                    />
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    * The artwork image itself is permanent. You can edit title, description, tags, and pricing above.
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* NÚT LƯU THAY ĐỔI */}
            <Box sx={{ mt: 5, textAlign: "center" }}>
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={formik.isSubmitting}
                startIcon={
                  formik.isSubmitting ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <SaveIcon />
                  )
                }
                sx={{
                  px: 6,
                  py: 1.5,
                  borderRadius: "30px",
                  fontSize: "1.05rem",
                  fontWeight: 700,
                  textTransform: "none",
                  background: "linear-gradient(45deg, #00b4db, #0083b0)",
                  color: "#fff",
                  boxShadow: "0 6px 20px rgba(0, 180, 219, 0.35)",
                  "&:hover": {
                    background: "linear-gradient(45deg, #0083b0, #00b4db)",
                    boxShadow: "0 8px 25px rgba(0, 180, 219, 0.45)",
                  },
                }}
              >
                {formik.isSubmitting ? "Saving Changes..." : "Save Changes"}
              </Button>
            </Box>
          </form>
        </Paper>
      </Container>

      {/* SNACKBAR THÔNG BÁO */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={2000}
        onClose={() => setShowSuccess(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity="success" sx={{ width: "100%", borderRadius: "14px", fontWeight: 600 }}>
          🎉 Artwork updated successfully! Redirecting...
        </Alert>
      </Snackbar>

      <Snackbar
        open={showError}
        autoHideDuration={3000}
        onClose={() => setShowError(false)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert severity="error" sx={{ width: "100%", borderRadius: "14px", fontWeight: 600 }}>
          {errorMessage || "Failed to update artwork. Please try again."}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default UpdateArtwork;
