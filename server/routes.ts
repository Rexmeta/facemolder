import type { Express } from "express";
import { createServer, type Server } from "http";
import { randomUUID } from "crypto";
import { storage } from "./storage";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { auValuesSchema } from "@shared/schema";
import { z } from "zod";

// Import the signObjectURL function
async function signObjectURL({
  bucketName,
  objectName,
  method,
  ttlSec,
}: {
  bucketName: string;
  objectName: string;
  method: "GET" | "PUT" | "DELETE" | "HEAD";
  ttlSec: number;
}): Promise<string> {
  const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";
  const request = {
    bucket_name: bucketName,
    object_name: objectName,
    method,
    expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
  };
  const response = await fetch(
    `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
    }
  );
  if (!response.ok) {
    throw new Error(
      `Failed to sign object URL, errorcode: ${response.status}, ` +
        `make sure you're running on Replit`
    );
  }

  const { signed_url: signedURL } = await response.json();
  return signedURL;
}

const processExpressionSchema = z.object({
  imageUrl: z.string().url(),
  auValues: auValuesSchema,
});

const downloadImageSchema = z.object({
  imageUrl: z.string().url(),
});

const setAclSchema = z.object({
  imageUrl: z.string().url(),
  visibility: z.enum(['public', 'private']),
});

export async function registerRoutes(app: Express): Promise<Server> {
  const objectStorageService = new ObjectStorageService();

  // Serve private objects (uploaded images) - simplified without ACL check
  app.get("/objects/:objectPath(*)", async (req, res) => {
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(req.path);
      // Get file metadata and stream directly without ACL check for now
      const [metadata] = await objectFile.getMetadata();
      res.set({
        "Content-Type": metadata.contentType || "application/octet-stream",
        "Content-Length": metadata.size,
        "Cache-Control": "public, max-age=3600",
      });
      const stream = objectFile.createReadStream();
      stream.on("error", (err) => {
        console.error("Stream error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Error streaming file" });
        }
      });
      stream.pipe(res);
    } catch (error) {
      console.error("Error accessing object:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Get upload URL for image - use public directory for face images
  app.post("/api/objects/upload", async (req, res) => {
    try {
      // Generate a unique filename for the public directory
      const objectId = randomUUID();
      const publicPaths = objectStorageService.getPublicObjectSearchPaths();
      const publicPath = publicPaths[0]; // Use first public path
      const fullPath = `${publicPath}/face-uploads/${objectId}`;
      
      // Parse the path to get bucket and object name
      const pathParts = fullPath.split('/');
      const bucketName = pathParts[1];
      const objectName = pathParts.slice(2).join('/');
      
      console.log(`Creating public upload URL for: ${bucketName}/${objectName}`);
      
      const uploadURL = await signObjectURL({
        bucketName,
        objectName,
        method: "PUT",
        ttlSec: 900, // 15 minutes
      });
      
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  // Get signed read URL for uploaded image
  app.post("/api/objects/get-public-url", async (req, res) => {
    try {
      const { uploadUrl } = z.object({ uploadUrl: z.string().url() }).parse(req.body);
      
      // Extract the object path from the upload URL
      const url = new URL(uploadUrl);
      const pathParts = url.pathname.split('/');
      if (pathParts.length < 3) {
        return res.status(400).json({ error: "Invalid upload URL format" });
      }
      
      const bucketName = pathParts[1];
      const objectName = pathParts.slice(2).join('/');
      
      console.log(`Getting signed read URL for: ${bucketName}/${objectName}`);
      
      // Generate a signed URL for reading the object
      const publicUrl = await signObjectURL({
        bucketName,
        objectName,
        method: "GET",
        ttlSec: 7200, // 2 hours
      });
      
      console.log(`Generated signed read URL: ${publicUrl}`);
      res.json({ publicUrl, success: true });
    } catch (error) {
      console.error("Error getting signed read URL:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to get signed read URL" });
    }
  });

  // Serve public objects
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Process expression with MagicFace
  app.post("/api/process-expression", async (req, res) => {
    try {
      const { imageUrl, auValues } = processExpressionSchema.parse(req.body);
      
      // TODO: Integrate with actual MagicFace API
      // For now, we'll simulate the API call
      console.log('Processing expression with AU values:', auValues);
      console.log('Original image URL:', imageUrl);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real implementation, this would:
      // 1. Download the original image from imageUrl
      // 2. Call MagicFace API with the image and AU values
      // 3. Upload the processed image to object storage
      // 4. Return the processed image URL
      
      // For demonstration, we'll return the original image as processed
      // In production, replace this with actual MagicFace integration
      // Use the original image URL directly for now
      const processedImageUrl = imageUrl;
      
      res.json({ 
        processedImageUrl,
        processingTime: 2.3,
        success: true 
      });
    } catch (error) {
      console.error("Error processing expression:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to process expression" });
    }
  });

  // Download processed image in high resolution
  app.post("/api/download-image", async (req, res) => {
    try {
      const { imageUrl } = downloadImageSchema.parse(req.body);
      
      // TODO: In a real implementation, this would:
      // 1. Fetch the high-resolution version of the processed image
      // 2. Return it as a blob for download
      
      // For demonstration, we'll return a placeholder response
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', 'attachment; filename="magicface_export.png"');
      
      // Return a 1x1 transparent PNG as placeholder
      const placeholderPNG = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        'base64'
      );
      
      res.send(placeholderPNG);
    } catch (error) {
      console.error("Error downloading image:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid request data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to download image" });
    }
  });

  // Save processed image metadata
  app.post("/api/images", async (req, res) => {
    try {
      const imageData = {
        userId: null, // For now, not implementing user auth
        originalImagePath: req.body.originalImagePath,
        processedImagePath: req.body.processedImagePath,
        auValues: req.body.auValues,
        presetUsed: req.body.presetUsed || null,
      };
      
      const savedImage = await storage.createImage(imageData);
      res.json(savedImage);
    } catch (error) {
      console.error("Error saving image:", error);
      res.status(500).json({ error: "Failed to save image" });
    }
  });

  // Get user's image history
  app.get("/api/images", async (req, res) => {
    try {
      const images = await storage.getUserImages(null); // For now, not implementing user auth
      res.json(images);
    } catch (error) {
      console.error("Error fetching images:", error);
      res.status(500).json({ error: "Failed to fetch images" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
