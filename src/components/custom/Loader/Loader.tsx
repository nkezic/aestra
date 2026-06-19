import { CircleLoader } from "react-spinners";

//Material-UI
import { Box } from "@mui/material";

import "./Loader.css";

export default function Loader() {
    return (
        <Box className="loader-container">
            <CircleLoader size={150} color="#4f7df0" />
        </Box>
    )
}