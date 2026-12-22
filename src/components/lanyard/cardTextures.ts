import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { lanyard } from "@/data/lanyard";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function baseCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1260;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const gradient = context.createLinearGradient(0, 0, 800, 1260);
  gradient.addColorStop(0, "#14213D");
  gradient.addColorStop(1, "#1E2B4A");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 800, 1260);
  context.strokeStyle = "rgba(143,168,214,0.15)";
  context.lineWidth = 2;
  for (let y = 45; y < 1260; y += 85) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(125, y);
    context.lineTo(200, y + 75);
    context.lineTo(440, y + 75);
    context.stroke();
    context.beginPath();
    context.arc(440, y + 75, 5, 0, Math.PI * 2);
    context.stroke();
  }
  context.textAlign = "center";
  return { canvas, context };
}

function finishTexture(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  context.globalCompositeOperation = "destination-in";
  context.beginPath();
  context.roundRect(0, 0, 800, 1260, 48);
  context.fill();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export async function createCardTextures() {
  const [portrait, logo] = await Promise.all([loadImage(lanyard.portrait), loadImage(lanyard.logo)]);
  const font = getComputedStyle(document.body).fontFamily;
  await Promise.all([
    document.fonts.load(`600 48px ${font}`).catch(() => []),
    document.fonts.load(`400 32px ${font}`).catch(() => []),
  ]);
  const front = baseCanvas();
  const photoWidth = 850;
  const photoHeight = photoWidth * portrait.naturalHeight / portrait.naturalWidth;
  front.context.drawImage(portrait, (800 - photoWidth) / 2, 1260 - photoHeight, photoWidth, photoHeight);
  const shade = front.context.createLinearGradient(0, 880, 0, 1260);
  shade.addColorStop(0, "rgba(20,33,61,0)");
  shade.addColorStop(0.55, "rgba(20,33,61,0.9)");
  shade.addColorStop(1, "#14213D");
  front.context.fillStyle = shade;
  front.context.fillRect(0, 880, 800, 380);
  front.context.fillStyle = "#ECEEF3";
  front.context.font = `600 57px ${font}`;
  front.context.fillText(lanyard.name, 400, 1115, 710);
  front.context.fillStyle = "#DCE3F0";
  front.context.font = `400 36px ${font}`;
  front.context.fillText(lanyard.role, 400, 1175, 710);
  const back = baseCanvas();
  const logoWidth = 300;
  const logoHeight = logoWidth * logo.naturalHeight / logo.naturalWidth;
  back.context.drawImage(logo, (800 - logoWidth) / 2, 430, logoWidth, logoHeight);
  back.context.fillStyle = "#ECEEF3";
  back.context.font = `400 36px ${font}`;
  back.context.fillText(lanyard.name, 400, 800, 710);
  return [finishTexture(front.canvas, front.context), finishTexture(back.canvas, back.context)];
}

export function createStrapTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.fillStyle = "#1E2B4A";
  context.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      context.fillStyle = (x + y) % 8 ? "rgba(143,168,214,0.15)" : "rgba(0,0,0,0.16)";
      context.fillRect(x, y, 3, 2);
    }
  }
  context.fillStyle = "#667BA0";
  context.fillRect(5, 0, 2, 128);
  context.fillRect(121, 0, 2, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapT = RepeatWrapping;
  return texture;
}
