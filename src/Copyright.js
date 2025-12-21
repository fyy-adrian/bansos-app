import * as React from 'react';
import Typography from '@mui/material/Typography';
import MuiLink from '@mui/material/Link';

export default function Copyright() {
  return (
    <Typography sx={{marginTop:"5vh", marginBottom:"20px"}} variant="body2" color="text.secondary" align="center">
      {'Copyright ©'}
      {new Date().getFullYear()}{' '}
      {'Kelompok 6. All Rights Reserved.'}
    </Typography>
  );
}
