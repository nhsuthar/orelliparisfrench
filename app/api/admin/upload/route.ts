import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

// Max file sizes: 15MB for images, 100MB for videos
const MAX_IMAGE_SIZE = 15 * 1024 * 1024;
const MAX_VIDEO_SIZE = 100 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set([
  // Images
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.svg',
  '.ico',
  '.gif',
  // Videos
  '.mp4',
  '.webm',
  '.mov',
  '.mkv',
]);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const mediaType = formData.get('mediaType') as string | null; // 'image', 'video', 'logo', 'favicon'

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No media file provided for upload.' },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();

    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return NextResponse.json(
        {
          success: false,
          error: `Unsupported file extension (${ext}). Please upload JPG, PNG, WEBP, SVG, ICO, or MP4/WebM video.`,
        },
        { status: 400 }
      );
    }

    const isVideo = ['.mp4', '.webm', '.mov', '.mkv'].includes(ext);
    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;

    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: `File size exceeds the limit (${isVideo ? '100MB for video' : '15MB for images'}).`,
        },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate safe unique filename
    const baseClean = path.basename(file.name, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
    const uniqueFileName = `${mediaType || (isVideo ? 'vid' : 'img')}-${Date.now()}-${baseClean}${ext}`;
    const targetPath = path.join(uploadsDir, uniqueFileName);

    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/uploads/${uniqueFileName}`;

    // If it's a favicon upload, also optionally update public/favicon.ico
    if (mediaType === 'favicon' || ext === '.ico') {
      try {
        const rootFavicon = path.join(process.cwd(), 'public', 'favicon.ico');
        fs.writeFileSync(rootFavicon, buffer);
      } catch (err) {
        console.warn('Could not mirror to root favicon.ico:', err);
      }
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName: uniqueFileName,
      originalName: file.name,
      size: file.size,
      isVideo,
      mimeType: file.type,
    });
  } catch (error: any) {
    console.error('Upload handler error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'File upload failed.' },
      { status: 500 }
    );
  }
}
