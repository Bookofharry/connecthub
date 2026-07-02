import Attachment from "../models/Attachment.js";

export async function uploadAttachment(request, response, next) {
  try {
    const attachment = await Attachment.create({
      workspaceId: request.params.workspaceId,
      uploadedBy: request.user.id,
      fileName: request.file.originalname,
      mimeType: request.file.mimetype,
      sizeBytes: request.file.size,
      storageProvider: "local",
      url: `/uploads/${request.file.filename}`,
      publicId: request.file.filename
    });

    response.status(201).json({
      data: {
        attachment: {
          id: attachment._id,
          fileName: attachment.fileName,
          mimeType: attachment.mimeType,
          sizeBytes: attachment.sizeBytes,
          url: attachment.url
        }
      }
    });
  } catch (error) {
    next(error);
  }
}
