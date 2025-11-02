import { NextRequest, NextResponse } from "next/server";
import {
  renderMediaOnLambda,
  getRenderProgress,
  getFunctions,
} from "@remotion/lambda/client";

import { RenderRequest } from "@/store/services/renderService";

// AWS Lambda configuration for Remotion
const allowedRegions = ["us-east-1"] as const;

type AwsRegion = (typeof allowedRegions)[number];

const AWS_CONFIG = {
  region: (process.env.AWS_REGION as AwsRegion) || "us-east-1",
  functionName: process.env.REMOTION_LAMBDA_FUNCTION,
  bucketName: process.env.REMOTION_AWS_S3_BUCKET,
  accessKeyId: process.env.REMOTION_AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.REMOTION_AWS_SECRET_ACCESS_KEY,
};

// Validate AWS configuration
const validateAWSConfig = () => {
  const missing = [];

  if (!AWS_CONFIG.accessKeyId) missing.push("AWS_ACCESS_KEY_ID");
  if (!AWS_CONFIG.secretAccessKey) missing.push("AWS_SECRET_ACCESS_KEY");
  if (!AWS_CONFIG.bucketName) missing.push("AWS_S3_BUCKET");

  if (missing.length > 0) {
    throw new Error(`Missing AWS configuration: ${missing.join(", ")}`);
  }
};

// Get deployed Lambda function dynamically
const getDeployedFunction = async () => {
  try {
    const functions = await getFunctions({
      region: AWS_CONFIG.region,
      compatibleOnly: true,
    });

    if (functions.length === 0) {
      throw new Error(
        "No compatible Remotion Lambda functions found. Please deploy a function first using: npx remotion lambda functions deploy",
      );
    }

    return functions[0].functionName;
  } catch (error) {
    console.error("Error getting Lambda functions:", error);
    // Fallback to environment variable if provided
    if (AWS_CONFIG.functionName) {
      return AWS_CONFIG.functionName;
    }
    throw new Error("Could not find deployed Remotion Lambda function");
  }
};

export async function POST(request: NextRequest) {
  try {
    const body: RenderRequest = await request.json();
    const { projectId, composition, outputSettings, projectData } = body;

    // Validate required fields
    if (!projectId || !composition || !outputSettings) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    // Determine output resolution
    const resolutionMap = {
      "720p": { width: 1280, height: 720 },
      "1080p": { width: 1920, height: 1080 },
      "4k": { width: 3840, height: 2160 },
    };

    const resolution =
      resolutionMap[outputSettings.resolution] || resolutionMap["1080p"];

    // Prepare canvas properties with resolution
    const canvasProperties = {
      ...composition.canvasProperties,
    };

    // Option 1: Local rendering for development/testing
    // if (process.env.NODE_ENV === 'development' || !AWS_CONFIG.accessKeyId) {
    //   console.log('Using local rendering for development...');

    //   const outputPath = path.join(os.tmpdir(), `${projectId}-${Date.now()}.${outputSettings.format}`);

    //   return NextResponse.json({
    //     success: true,
    //     taskId: `local-${Date.now()}`,
    //     localPath: outputPath,
    //     estimatedTime: Math.ceil(composition.canvasProperties.durationInFrames / composition.canvasProperties.fps),
    //     renderMetadata: {
    //       composition: 'Main',
    //       resolution: `${resolution.width}x${resolution.height}`,
    //       duration: composition.canvasProperties.durationInFrames / composition.canvasProperties.fps,
    //       fps: composition.canvasProperties.fps,
    //       codec: outputSettings.format === 'webm' ? 'vp8' : 'h264',
    //       quality: outputSettings.quality,
    //     },
    //   });
    // }

    // Option 2: AWS Lambda rendering for production

    validateAWSConfig();

    // Get the deployed function name dynamically
    const functionName = await getDeployedFunction();

    // Bundle the composition

    // const bundleLocation = await bundle({
    //   entryPoint: path.join(process.cwd(), 'remotion/index.ts'),
    //   webpackOverride: (config) => ({
    //     ...config,
    //     optimization: {
    //       ...config.optimization,
    //       minimize: true,
    //     },
    //   }),
    // });

    // Deploy bundle to S3
    // console.log('Deploying bundle to S3...');
    // const { serveUrl } = await deploySite({
    //   entryPoint: bundleLocation,
    //   bucketName: AWS_CONFIG.bucketName,
    //   siteName: `${projectId}-${Date.now()}`, // Unique site name
    //   region: AWS_CONFIG.region,
    //   credentials: {
    //     accessKeyId: AWS_CONFIG.accessKeyId!,
    //     secretAccessKey: AWS_CONFIG.secretAccessKey!,
    //   },
    // });

    // console.log('Bundle deployed to:', serveUrl);

    // Quality settings for different codecs
    const getQualitySettings = (quality: string, format: string) => {
      const settings = {
        mp4: {
          low: { crf: 28, videoBitrate: "1000k" },
          medium: { crf: 23, videoBitrate: "2500k" },
          high: { crf: 18, videoBitrate: "5000k" },
        },
        webm: {
          low: { crf: 30, videoBitrate: "800k" },
          medium: { crf: 25, videoBitrate: "2000k" },
          high: { crf: 20, videoBitrate: "4000k" },
        },
      };

      return (
        settings[format as keyof typeof settings]?.[
          quality as keyof typeof settings.mp4
        ] || settings.mp4.medium
      );
    };

    const qualitySettings = getQualitySettings(
      outputSettings.quality,
      outputSettings.format,
    );

    // Start Lambda render
    const { renderId, bucketName } = await renderMediaOnLambda({
      region: AWS_CONFIG.region,
      functionName: functionName,
      composition: "Main",
      serveUrl:
        "https://remotionlambda-useast1-9lg2vcgofo.s3.us-east-1.amazonaws.com/sites/prod-tanish/index.html",
      codec: outputSettings.format === "webm" ? "vp8" : "h264",
      inputProps: {
        tracks: composition.tracks,
        canvasProperties,
        DURATION_IN_FRAMES: composition.canvasProperties.durationInFrames,
        targetResolution: resolution,
      },

      videoBitrate: qualitySettings.videoBitrate,
      audioBitrate: "128k",
      imageFormat: "jpeg",
      maxRetries: 1,
      // framesPerLambda: 40,
      privacy: "public",
      // deleteAfter: "7-days", To make links not expire
      downloadBehavior: {
        type: "download",
        fileName: `${projectData?.name}-${Date.now()}.${outputSettings.format}`,
      },
    });

    return NextResponse.json({
      success: true,
      taskId: renderId,
      bucketName: bucketName,
      estimatedTime: Math.ceil(
        (composition.canvasProperties.durationInFrames /
          composition.canvasProperties.fps) *
          1.5,
      ),
      renderMetadata: {
        composition: "Main",
        resolution: `${resolution.width}x${resolution.height}`,
        duration:
          composition.canvasProperties.durationInFrames /
          composition.canvasProperties.fps,
        fps: composition.canvasProperties.fps,
        codec: outputSettings.format === "webm" ? "vp8" : "h264",
        quality: outputSettings.quality,
      },
    });
  } catch (error) {
    // console.error("Render error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    const isLambdaError =
      errorMessage.includes("Lambda") || errorMessage.includes("function");
    const isBundleError =
      errorMessage.includes("bundle") || errorMessage.includes("webpack");
    const isAWSConfigError = errorMessage.includes("Missing AWS configuration");
    const isFunctionError = errorMessage.includes(
      "No compatible Remotion Lambda functions found",
    );

    return NextResponse.json(
      {
        error: "Failed to start render process",
        details: errorMessage,
        type: isAWSConfigError
          ? "config"
          : isFunctionError
            ? "function"
            : isLambdaError
              ? "lambda"
              : isBundleError
                ? "bundle"
                : "general",
        timestamp: new Date().toISOString(),
        ...(isFunctionError && {
          suggestion: "Run: npx remotion lambda functions deploy",
        }),
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const taskId = searchParams.get("taskId");

    if (!taskId) {
      return NextResponse.json(
        { error: "Task ID is required" },
        { status: 400 },
      );
    }

    // Handle AWS Lambda renders
    validateAWSConfig();

    const functionName = await getDeployedFunction();

    // Add explicit credentials to getRenderProgress
    const progress = await getRenderProgress({
      renderId: taskId,
      bucketName: AWS_CONFIG.bucketName!,
      functionName: functionName,
      region: AWS_CONFIG.region,
    });

    // Rest of your existing progress handling code...
    const totalFrames = progress.framesRendered || 1;
    const renderedFrames = progress.framesRendered || 0;
    const progressPercentage = Math.round(
      (progress.overallProgress || 0) * 100,
    );

    let status: string;

    if (progress.done) {
      status = "completed";
    } else if (progress.fatalErrorEncountered) {
      status = "failed";
    } else if (progress.renderSize === 0 && renderedFrames === 0) {
      status = "queued";
    } else {
      status = "rendering";
    }

    return NextResponse.json({
      taskId,
      status,
      progress: progressPercentage,
      details: {
        renderedFrames,
        totalFrames,
        renderSize: progress.renderSize,
        timeToFinish: progress.timeToFinish,
        costs: progress.costs,
        currentStep: progress.renderSize > 0 ? "encoding" : "rendering",
      },
      url: progress.outputFile || undefined,
      error: progress.fatalErrorEncountered
        ? {
            message: "Render failed",
            details: progress.errors?.[0]?.message || "Unknown error",
            type: progress.errors?.[0]?.type || "general",
          }
        : undefined,
      estimatedCompletion: progress.timeToFinish
        ? new Date(Date.now() + progress.timeToFinish * 1000).toISOString()
        : undefined,
    });
  } catch (error) {
    // console.error("Status check error:", error);

    return NextResponse.json(
      {
        error: "Failed to check render status",
        details: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { renderId, type, payload } = body;

    // Handle different webhook events
    switch (type) {
      case "render-progress":
        // console.log(`Render ${renderId} progress:`, payload.progress);
        break;
      case "render-complete":
        // console.log(`Render ${renderId} completed:`, payload.outputFile);
        break;
      case "render-error":
        // console.error(`Render ${renderId} failed:`, payload.error);
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    // console.error("Webhook error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
