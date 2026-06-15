using Microsoft.AspNetCore.Mvc;
using OpenMe.Api.Services;

namespace OpenMe.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PdfController : ControllerBase
{
    private readonly PdfService _pdfService;

    public PdfController(PdfService pdfService)
    {
        _pdfService = pdfService;
    }

    [HttpPost("convert")]
    public async Task<IActionResult> ConvertImagesToPdf(IFormFileCollection files)
    {
        if (files == null || files.Count == 0)
            return BadRequest("No files uploaded.");

        var allowedTypes = new[] { "image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp" };
        if (!files.All(f => allowedTypes.Contains(f.ContentType)))
            return BadRequest("Only image files are allowed (JPEG, PNG, WebP, GIF, BMP).");

        var imageDataList = new List<byte[]>();
        foreach (var file in files)
        {
            using var ms = new MemoryStream();
            await file.CopyToAsync(ms);
            imageDataList.Add(ms.ToArray());
        }

        var pdfBytes = _pdfService.ConvertImagesToPdf(imageDataList);
        return File(pdfBytes, "application/pdf", "converted.pdf");
    }
}
