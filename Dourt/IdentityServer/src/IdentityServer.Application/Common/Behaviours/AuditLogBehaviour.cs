using System.Text.Json;
using MediatR;
using Microsoft.Extensions.Logging;
using Dourt.IdentityServer.Application.Common.Interfaces;

namespace Dourt.IdentityServer.Application.Common.Behaviours;

public class AuditLogBehaviour<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
{
    private readonly IAuditLogService _auditLogService;
    private readonly ILogger<AuditLogBehaviour<TRequest, TResponse>> _logger;

    public AuditLogBehaviour(IAuditLogService auditLogService, ILogger<AuditLogBehaviour<TRequest, TResponse>> logger)
    {
        _auditLogService = auditLogService;
        _logger = logger;
    }

    public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        if (request is not IAuditable auditableRequest)
            return await next();

        var response = await next();

        try
        {
            await _auditLogService.LogAsync(
                auditableRequest.UserId,
                auditableRequest.Action,
                auditableRequest.EntityType,
                auditableRequest.EntityId,
                auditableRequest.OldValues,
                auditableRequest.NewValues,
                auditableRequest.IpAddress,
                cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Audit log failed for {Action}", auditableRequest.Action);
        }

        return response;
    }
}
