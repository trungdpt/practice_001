using Microsoft.EntityFrameworkCore;
using Dourt.IdentityServer.Domain.Entities;

namespace Dourt.IdentityServer.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<AuditLog> AuditLogs { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
