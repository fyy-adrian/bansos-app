import Container from "@mui/material/Container";
import Link from "../src/Link";
import Button from "@mui/material/Button";
import classes from "./css/index.module.css";
import Image from 'next/image'
import LogoLampung from '../src/images/logo_bandar_lampung.png'
import Walikota from '../src/images/walikota_bdl.png'
import WakilWalikota from '../src/images/wakil_walikota_bdl.png'
import { Fragment } from "react";
import Copyright from "../src/Copyright";

export default function Index() {
  return (
    <Fragment>

      <Container maxWidth="sm">
        <div className={classes.logo}><Image height="200" width="170" src={LogoLampung} /></div>
        <h1 className={classes.text}>
          Daftarkan Diri Anda Agar Dapat Menikmati Bantuan Sosial.
          <br />
        </h1>
        <div className={classes.center}>
          <Button variant="contained" component={Link} noLinkStyle href="/form-container">
            Daftar
          </Button>
        </div>
        <div style={{
          display: "flex",
          flexDirection: "row",
          gap: "48px",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <div className={classes.logo}><Image height="150" width="150" src={Walikota} /></div>
            <div style={{ fontSize: "15px", fontWeight: "bold" }}>Hj. Eva Dwiana</div>
            <div style={{ fontSize: "15px" }}>Walikota Bandar Lampung</div>
          </div>
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <div className={classes.logo}><Image height="150" width="150" src={WakilWalikota} /></div>
            <div style={{ fontSize: "15px", fontWeight: "bold" }}>Deddy Amarullah</div>
            <div style={{ fontSize: "15px" }}>Wakil Walikota Bandar Lampung</div>
          </div>
        </div>
      </Container>
      <Copyright />
    </Fragment>
  );
}
