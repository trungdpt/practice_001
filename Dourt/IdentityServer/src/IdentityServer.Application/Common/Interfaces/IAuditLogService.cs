namespace Dourt.IdentityServer.Application.Common.Interfaces;

public interface IAuditLogService
{
    Task LogAsync(
        string userId,
        string action,
        string entityType,
        string? entityId,
        string? oldValues,
        string? newValues,
        string? ipAddress,
        CancellationToken cancellationToken = default);
}
