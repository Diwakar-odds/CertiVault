import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getEnv } from "../config/env.js";
import { globalCache } from "../utils/cache.js";

const getClient = () => {
  const { awsRegion, awsAccessKeyId, awsSecretAccessKey } = getEnv();
  return new S3Client({
    region: awsRegion,
    credentials: {
      accessKeyId: awsAccessKeyId,
      secretAccessKey: awsSecretAccessKey,
    },
  });
};

export const uploadToS3 = async ({ key, buffer, mimeType }) => {
  const { awsBucket } = getEnv();
  await getClient().send(
    new PutObjectCommand({
      Bucket: awsBucket,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
      ServerSideEncryption: "AES256",
    })
  );
  return { bucket: awsBucket, key };
};

export const deleteFromS3 = async (key) => {
  const { awsBucket } = getEnv();
  await getClient().send(new DeleteObjectCommand({ Bucket: awsBucket, Key: key }));
};

export const getPresignedUrl = async (key) => {
  const { awsBucket, presignedUrlExpiry } = getEnv();
  
  const cachedUrl = globalCache.get(key);
  if (cachedUrl) return cachedUrl;

  const url = await getSignedUrl(getClient(), new GetObjectCommand({ Bucket: awsBucket, Key: key }), {
    expiresIn: presignedUrlExpiry,
  });

  // Cache for slightly less than actual expiry to avoid race conditions
  const ttl = (presignedUrlExpiry - 10) * 1000;
  if (ttl > 0) {
    globalCache.set(key, url, ttl);
  }

  return url;
};
