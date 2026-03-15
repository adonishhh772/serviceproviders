import asyncio
from uuid import UUID

from loguru import logger


async def deliver_notification(notification_id: UUID) -> None:
    logger.info("Delivering notification", notification_id=str(notification_id))
    await asyncio.sleep(0)


async def send_email_stub(to_address: str, subject: str) -> None:
    logger.info("Email stub", to=to_address, subject=subject)
    await asyncio.sleep(0)


async def main() -> None:  # pragma: no cover - worker entry point
    logger.info("Worker ready. Awaiting tasks...")
    while True:
        await asyncio.sleep(60)


if __name__ == "__main__":
    asyncio.run(main())
