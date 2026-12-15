# StudyVault Backend

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to a MongoDB connection string.
3. Set `JWT_SECRET` to a long random value.
4. Run `npm install`.
5. Run `npm run dev`.

The API runs at `http://localhost:5000`.

## Optional AI

Set `OPENAI_API_KEY` on the backend to enable AI-generated answers. To ground an answer in a document, select one of your uploaded, text-based PDFs in the frontend. The backend extracts relevant passages and sends those passages to the configured AI provider. Scanned PDFs require OCR, which is not currently supported. PDF-grounded requests return an error rather than a generic answer if extraction or AI generation fails. Requests without a selected PDF may use local study templates.

The uploaded PDF text is sent to the configured AI provider when generating a PDF-grounded answer. Do not upload documents unless you are comfortable with that processing.

## API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/profile`
- `GET /api/materials`
- `GET /api/materials/shared`
- `POST /api/materials`
- `DELETE /api/materials/:id`
- `POST /api/ai/chat`
- `POST /api/ai/answer`
- `GET /api/saved`
- `POST /api/saved`

For `POST /api/ai/chat` and `POST /api/ai/answer`, include the selected uploaded material's `materialId` to use its PDF text as context.
