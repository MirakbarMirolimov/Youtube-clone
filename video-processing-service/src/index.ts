import express from "express";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from 'ffmpeg-static'
ffmpeg.setFfmpegPath(ffmpegPath as string)

const app = express();
app.use(express.json())

app.get('/', (req, res) => {
  res.send("Home Page")
});

app.post('/process-video', (req, res) => {

  const inputFilePath = req.body.inputFilePath
  const outputFilePath = req.body.outputFilePath

  if (!inputFilePath || !outputFilePath){
    res.status(400).send(`Missing File Paths`)
  }

  ffmpeg(inputFilePath)
  .videoCodec("libx264")
  .outputOptions([
    "-y",
    "-vf scale=trunc(iw*360/ih/2)*2:360",
    "-preset veryfast",
    "-movflags +faststart"
  ])
  .on("start", cmd => console.log("▶", cmd))
  .on("stderr", line => console.log("FFmpeg:", line))
  .on("end", () => res.send("✅ Conversion successful"))
  .on("error", err => {
    console.error("❌", err.message);
    res.status(500).send(err.message);
  })
  .save(outputFilePath);


});

const port = process.env.PORT || 3000 
app.listen(port, () => {
  console.log(`The Video Processing Service is running on this url: http://localhost:${port}`);
});