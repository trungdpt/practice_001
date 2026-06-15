using PdfSharpCore.Pdf;
using PdfSharpCore.Drawing;

namespace OpenMe.Api.Services;

public class PdfService
{
    public byte[] ConvertImagesToPdf(IReadOnlyList<byte[]> imageFiles)
    {
        using var document = new PdfDocument();

        foreach (var imageData in imageFiles)
        {
            using var xImage = XImage.FromStream(() => new MemoryStream(imageData));

            var page = document.AddPage();
            page.Width = xImage.PointWidth;
            page.Height = xImage.PointHeight;

            using var gfx = XGraphics.FromPdfPage(page);
            gfx.DrawImage(xImage, 0, 0, xImage.PointWidth, xImage.PointHeight);
        }

        using var outStream = new MemoryStream();
        document.Save(outStream);
        return outStream.ToArray();
    }
}
