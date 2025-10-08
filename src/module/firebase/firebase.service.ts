import { BadRequestException, Injectable } from '@nestjs/common';
import { Auth } from 'firebase-admin/auth';
import { Database } from 'firebase-admin/database';
import { Messaging } from 'firebase-admin/messaging';
import { Storage } from 'firebase-admin/storage';
import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';
import { Bucket } from '@google-cloud/storage';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FirebaseService {
  private auth: Auth;
  private messaging: Messaging;
  private storage: Storage;
  private database: Database;
  private bucket: Bucket;

  constructor(private readonly configService: ConfigService) {
    const firebaseConfig: admin.ServiceAccount = {
      projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
      clientEmail: this.configService.get<string>('FIREBASE_CLIENT_EMAIL'),
      privateKey: this.configService
        .get<string>('FIREBASE_PRIVATE_KEY')
        ?.replace(/\\n/g, '\n'),
    };
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert(firebaseConfig),
        storageBucket: this.configService.get<string>(
          'FIREBASE_STORAGE_BUCKET',
        ),
      });
    }

    this.bucket = admin.storage().bucket();
  }

  async upload(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('File is required');
    }

    const fileName = `upload/${uuidv4()}-${file.originalname}`;
    const fileUpload = this.bucket.file(fileName);

    await fileUpload.save(file.buffer, {
      contentType: file.mimetype,
      metadata: { firebaseStorageDownloadTokens: uuidv4() },
    });

    return `https://firebasestorage.googleapis.com/v0/b/${this.bucket.name}/o/${encodeURIComponent(
      fileName,
    )}?alt=media`;
  }

  async uploads(files: Array<Express.Multer.File>) {
    if (!files || !files.length) {
      throw new BadRequestException('Files are required');
    }

    return await Promise.all(
      files.map(async (file) => await this.upload(file)),
    );
  }

  getAuth() {
    return this.auth;
  }

  getMessaging() {
    return this.messaging;
  }

  getDatabase() {
    return this.database;
  }

  getStorage() {
    return this.storage;
  }
}
