import path from "node:path";
import { fileURLToPath } from "node:url";
import { readdir } from "node:fs/promises";
import { Worker } from "node:worker_threads";

const _fileName = fileURLToPath(import.meta.url);
const __dirname = path.dirname(_fileName);

const WORKER_FILE_PATH = path.join(__dirname, "worker.js");

async function runWorker(imagePath, fileName) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_FILE_PATH, {
      workerData: { imagePath, fileName },
    });
    worker.on("message", resolve);
    worker.on("error", reject);
    worker.on("exit", (code) => {
      if (code !== 0)
        reject(new Error(`Worker stopped with exit code ${code}`));
    });
  });
}

async function main() {
  const INPUT_DIR = path.join(__dirname, "input-images");
  const files = await readdir(INPUT_DIR);
  const imageFiles = files.filter((file) => /\.(jpg|jpeg|png)$/i.test(file));

  const startTime = Date.now();

  // This is not right approach -> 100 files = 100 works
  const imagePromises = imageFiles.map(async (file) => {
    const filePath = path.join(INPUT_DIR, file);
    const data = await runWorker(filePath, file);
    return data;
  });

  await Promise.all(imagePromises);

  const totalTimeMs = Date.now() - startTime;
  const totalTimeSeconds = (totalTimeMs / 1000).toFixed(2);

  console.log(`Total Time (With Multithreading): ${totalTimeSeconds} seconds`);
}

await main();
