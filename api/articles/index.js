const { BlobServiceClient } = require("@azure/storage-blob");

const CONTAINER = "blog-data";
const BLOB_NAME = "articles.json";

async function getClient() {
  const connStr = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (!connStr) throw new Error("AZURE_STORAGE_CONNECTION_STRING not set");
  const client = BlobServiceClient.fromConnectionString(connStr);
  const container = client.getContainerClient(CONTAINER);
  await container.createIfNotExists({ access: "blob" });
  return container.getBlockBlobClient(BLOB_NAME);
}

module.exports = async function (context, req) {
  context.res = { headers: { "Content-Type": "application/json" } };

  try {
    const blobClient = await getClient();

    // GET - leggi articoli
    if (req.method === "GET") {
      try {
        const download = await blobClient.downloadToBuffer();
        const articles = JSON.parse(download.toString());
        context.res.body = JSON.stringify(articles);
      } catch (e) {
        // Blob non esiste ancora, ritorna array vuoto
        context.res.body = JSON.stringify([]);
      }
      return;
    }

    // POST - salva articoli (array completo)
    if (req.method === "POST") {
      const articles = req.body;
      if (!Array.isArray(articles)) {
        context.res.status = 400;
        context.res.body = JSON.stringify({ error: "Expected array" });
        return;
      }
      const data = JSON.stringify(articles, null, 2);
      await blobClient.upload(data, Buffer.byteLength(data), { overwrite: true });
      context.res.body = JSON.stringify({ ok: true, count: articles.length });
      return;
    }

    context.res.status = 405;
    context.res.body = JSON.stringify({ error: "Method not allowed" });

  } catch (err) {
    context.log.error(err);
    context.res.status = 500;
    context.res.body = JSON.stringify({ error: err.message });
  }
};
